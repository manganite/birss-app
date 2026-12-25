import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import {
  formatMatrixSymbol,
  getAlternateSettings,
  getGroup,
  getHalvingSubgroup,
  getParentGroup,
  getSymmetryOperations,
} from '../services/symmetryGroups';
import { BIRSS_GENERATORS } from './birssGenerators';
import { tableRows } from '../services/testUtils/birssTableParsers';
import {
  sigma,
  sigmaPrime,
  refClose,
  refSetsEqual,
  type RefMatrix3x3,
} from '../services/birssGenerators.reference.fixtures';

/**
 * Steps 2-4 of BIRSS-APP-CONVENTIONS-REFERENCE.md: for every Default-setting group,
 * the app's operator set (getGroup, from the symcrys package) must equal Birss
 * Table 6's. Per the convention contract, the authoritative reference is Table 6's
 * *operator column*; this test anchors instead at Table B's sigma(N)/sigma'(N)
 * generator column, closed with the independent sigma pool, as an **exact proxy**:
 * sigma-closure == operator column for all 90 rows is guaranteed by birss-tables
 * table-6 "2026-07 pass 5" (book-scan verification; documented there). The proxy is
 * used because the operator column's compressed multiplicity notation (`9(2)`,
 * `3(2⊥)`) is azimuth-silent for trigonal/hexagonal rows and cannot be parsed into
 * exact matrices. Any future edit to table-6.md must re-establish the sigma-operator
 * consistency before this test's anchor remains valid. Comparison is at the matrix
 * level (birssGenerators.reference.fixtures.ts's independent pool + closure), not
 * formatted-string level, so a bug in the app's own display labeling
 * (formatMatrixSymbol) can't hide or fake a mismatch here. Grey groups (Table C)
 * have no sigma(N) column of their own; their reference generators are the parent's
 * sigma(N) list plus a pure time-reversal generator, per Step 4's rule
 * grey = parent ⊗ {1, 1'}.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REFERENCE_PATH = path.resolve(__dirname, '../../birss-tables/table-nomenclature.md');
const content = readFileSync(REFERENCE_PATH, 'utf-8');

function stripBackticks(s: string): string {
  return s.replace(/^`|`$/g, '');
}

function extractSection(startHeading: string, endHeading?: string): string {
  const startIdx = content.indexOf(startHeading);
  if (startIdx === -1) throw new Error(`Heading not found in table-nomenclature.md: ${startHeading}`);
  const afterStart = content.slice(startIdx);
  if (!endHeading) return afterStart;
  const endIdx = afterStart.indexOf(endHeading);
  if (endIdx === -1) throw new Error(`End heading not found after ${startHeading}: ${endHeading}`);
  return afterStart.slice(0, endIdx);
}

function extractSigmaIndices(s: string): number[] {
  return [...s.matchAll(/\((\d)\)/g)].map((m) => Number(m[1]));
}

interface GeneratorSpec {
  unitaryIdx: number[];
  antiunitaryIdx: number[];
}

function parseGeneratorCell(cell: string): GeneratorSpec {
  const parts = cell.split('/');
  return {
    unitaryIdx: extractSigmaIndices(parts[0] ?? ''),
    antiunitaryIdx: parts[1] ? extractSigmaIndices(parts[1]) : [],
  };
}

function toReferenceGenerators(spec: GeneratorSpec): RefMatrix3x3[] {
  return [...spec.unitaryIdx.map(sigma), ...spec.antiunitaryIdx.map(sigmaPrime)];
}

// --- Table B: 90 non-grey groups, key -> generator spec ---
const tableBRows = tableRows(extractSection('## Table B', '## Table C'));
const tableBHeader = tableBRows[0];
const EXPECTED_TABLE_B_HEADER = ['Schoenflies', 'App key', 'Symmetry operators', "σ(N) / σ'(N)"];
if (JSON.stringify(tableBHeader) !== JSON.stringify(EXPECTED_TABLE_B_HEADER)) {
  throw new Error(
    `Table B header changed shape, parser needs updating.\nExpected: ${JSON.stringify(EXPECTED_TABLE_B_HEADER)}\nActual:   ${JSON.stringify(tableBHeader)}`,
  );
}
const TABLE_B = new Map<string, GeneratorSpec>();
for (const cells of tableBRows.slice(1)) {
  TABLE_B.set(stripBackticks(cells[1]), parseGeneratorCell(cells[3]));
}

// --- Table C: 32 grey groups, key -> parent key ---
const tableCRows = tableRows(extractSection('## Table C'));
const tableCHeader = tableCRows[0];
const EXPECTED_TABLE_C_HEADER = ['System', 'Schoenflies', 'App key', 'HM full', 'Shubnikov', 'Parent'];
if (JSON.stringify(tableCHeader) !== JSON.stringify(EXPECTED_TABLE_C_HEADER)) {
  throw new Error(
    `Table C header changed shape, parser needs updating.\nExpected: ${JSON.stringify(EXPECTED_TABLE_C_HEADER)}\nActual:   ${JSON.stringify(tableCHeader)}`,
  );
}
const TABLE_C = new Map<string, string>();
for (const cells of tableCRows.slice(1)) {
  TABLE_C.set(stripBackticks(cells[2]), stripBackticks(cells[5]));
}

function referenceGeneratorsFor(key: string): RefMatrix3x3[] {
  const direct = TABLE_B.get(key);
  if (direct) return toReferenceGenerators(direct);

  const parentKey = TABLE_C.get(key);
  if (parentKey === undefined) throw new Error(`Key not found in Table B or Table C: ${key}`);
  const parentSpec = TABLE_B.get(parentKey);
  if (!parentSpec) throw new Error(`Grey group ${key}'s parent ${parentKey} not found in Table B`);
  if (parentSpec.antiunitaryIdx.length > 0)
    throw new Error(`Grey group ${key}'s parent ${parentKey} unexpectedly has antiunitary generators`);
  return [...parentSpec.unitaryIdx.map(sigma), sigmaPrime(0)];
}

function appClosedGroup(key: string) {
  const group = getGroup(key);
  if (!group) throw new Error(`No group for ${key}`);
  return group;
}

// Memoized reference closures (T4): the watch-list below re-asserts groups already covered by
// the all-keys loop above it; memoizing refClose per key keeps those named, documenting
// checkpoints at zero recompute cost. The app side (appClosedGroup) is already process-cached
// by getGroup.
const refClosedCache = new Map<string, ReturnType<typeof refClose>>();
function refClosedFor(key: string): ReturnType<typeof refClose> {
  let g = refClosedCache.get(key);
  if (!g) {
    g = refClose(referenceGeneratorsFor(key));
    refClosedCache.set(key, g);
  }
  return g;
}

const ALL_KEYS = [...TABLE_B.keys(), ...TABLE_C.keys()];

describe('operatorSet.reference — app operator set matches Birss Table 6 (via table-nomenclature.md Table B/C)', () => {
  it('covers all 122 Default-setting groups (90 Table B + 32 Table C)', () => {
    expect(TABLE_B.size).toBe(90);
    expect(TABLE_C.size).toBe(32);
  });

  for (const key of ALL_KEYS) {
    it(`${key}: the generators of the operations dialog are the printed ones, in their order`, () => {
      expect(BIRSS_GENERATORS[key]).toEqual(
        referenceGeneratorsFor(key).map((m) => formatMatrixSymbol(m).replace(/[⁺⁻]/, '')),
      );
    });

    it(`${key}: closed operator set matches Table 6`, () => {
      const refGroup = refClosedFor(key);
      const appGroup = appClosedGroup(key);
      expect(refSetsEqual(refGroup, appGroup)).toBe(true);
    });
  }

  describe('watch list — orientation-sensitive groups called out in BIRSS-APP-CONVENTIONS-REFERENCE.md', () => {
    it("m'm'm: operator set matches Birss (2_z unprimed), not ITC's mm'm' (2_x)", () => {
      const refGroup = refClosedFor("m'm'm");
      const appGroup = appClosedGroup("m'm'm");
      expect(refSetsEqual(refGroup, appGroup)).toBe(true);
    });

    it("2'm'm: operator set matches Birss Table 6's rotated orientation (2-fold ∥ a)", () => {
      const refGroup = refClosedFor("2'm'm");
      const appGroup = appClosedGroup("2'm'm");
      expect(refSetsEqual(refGroup, appGroup)).toBe(true);
    });

    it("-4'm2': operator set matches Birss Table 6's rotated orientation", () => {
      const refGroup = refClosedFor("-4'm2'");
      const appGroup = appClosedGroup("-4'm2'");
      expect(refSetsEqual(refGroup, appGroup)).toBe(true);
    });

    it("-6'2m': operator set matches Birss Table 6's rotated orientation", () => {
      const refGroup = refClosedFor("-6'2m'");
      const appGroup = appClosedGroup("-6'2m'");
      expect(refSetsEqual(refGroup, appGroup)).toBe(true);
    });

    it.each(['m-3', "m'-3'", 'm-3m', "m-3m'", "m'-3'm'", "m'-3'm"])(
      '%s: cubic bar family operator set matches Table 6 (name-only symbol divergence)',
      (key) => {
        const refGroup = refClosedFor(key);
        const appGroup = appClosedGroup(key);
        expect(refSetsEqual(refGroup, appGroup)).toBe(true);
      },
    );
  });
});

/**
 * The alternate settings: each is the Default group in a turned frame, S·G·S⁻¹, with the rotation S that
 * the name of the setting states. Held against the closure of Birss's generators, so that no entry of
 * ITC_SETTINGS can name another group or another frame.
 */
describe('operatorSet.reference — alternate settings are the turned Default groups', () => {
  const rotationZ = (degrees: number): number[][] => {
    const [c, s] = [Math.cos((degrees * Math.PI) / 180), Math.sin((degrees * Math.PI) / 180)];
    return [
      [c, -s, 0],
      [s, c, 0],
      [0, 0, 1],
    ];
  };
  const permutations: Record<string, number[][]> = {
    // The two-fold axis from z to x, and from z to y, by the cyclic permutations of the axes.
    'a-unique': [
      [0, 0, 1],
      [1, 0, 0],
      [0, 1, 0],
    ],
    'b-unique': [
      [0, 1, 0],
      [0, 0, 1],
      [1, 0, 0],
    ],
    // From z to y, with x reversed.
    'Second (b-unique, ITC)': [
      [-1, 0, 0],
      [0, 0, 1],
      [0, 1, 0],
    ],
  };
  const product = (a: number[][], b: number[][]) =>
    a.map((row) => [0, 1, 2].map((j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));

  let settings = 0;
  for (const key of ALL_KEYS) {
    (getAlternateSettings(key) ?? []).forEach(({ name }, i) => {
      settings++;
      it(`${key}, setting ${i + 2} (${name})`, () => {
        const s = permutations[name] ?? rotationZ(/^-?4/.test(key) ? 45 : 30);
        const inverse = [0, 1, 2].map((r) => [0, 1, 2].map((c) => s[c][r]));
        const turned = refClosedFor(key).map((g) => ({ ...g, m: product(product(s, g.m), inverse) }));
        expect(refSetsEqual(turned, getGroup(key, i + 2)!)).toBe(true);
      });
    });
  }
  it('covers all 54 alternate settings', () => expect(settings).toBe(54));
});

/** The classical subgroup of Table 6 for the 58 black-and-white groups, against the dialog's halving
 * subgroup and parent group. */
describe('operatorSet.reference — halving subgroup and parent group match Birss Table 6', () => {
  const table6 = readFileSync(
    path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../birss-tables/table-6.md'),
    'utf-8',
  );
  // Table 6 prints the cubic symbols without the bar on the 3.
  const appKeys: Record<string, string> = {
    m3: 'm-3',
    "m'3": "m'-3'",
    m3m: 'm-3m',
    "m3m'": "m-3m'",
    "m'3m'": "m'-3'm'",
    "m'3m": "m'-3'm",
  };
  const rows = table6
    .split('\n')
    .filter((line) => /^\| (Triclinic|Monoclinic|Orthorhombic|Tetragonal|Trigonal|Hexagonal|Cubic) \|/.test(line))
    .map((line) =>
      line
        .split('|')
        .slice(1, -1)
        .map((cell) => cell.trim()),
    )
    .map((cells) => ({ key: appKeys[cells[1]] ?? cells[1], subgroup: appKeys[cells[3]] ?? cells[3] }));
  /** The kinds of the operations, without their axes, since the subgroup can lie in another frame. */
  const kinds = (symbols: readonly string[]) => symbols.map((s) => s.replace(/_[^⁺⁻']*/, '').replace(/'/g, '')).sort();

  it('Table 6 has 90 rows, 58 of them with a classical subgroup', () => {
    expect(rows).toHaveLength(90);
    expect(rows.filter((row) => row.subgroup !== '-')).toHaveLength(58);
  });

  for (const { key, subgroup } of rows) {
    it(`${key}: ${subgroup === '-' ? 'none' : subgroup}`, () => {
      const halving = getHalvingSubgroup(key);
      const parent = getParentGroup(key);
      if (subgroup === '-') {
        expect([halving, parent]).toEqual([null, null]);
        return;
      }
      // The operations without time reversal, in the order of the list, are those of the subgroup.
      const operations = getSymmetryOperations(key);
      expect(halving).toEqual(operations.filter((symbol) => !symbol.endsWith("'")));
      expect(kinds(halving!)).toEqual(kinds(getSymmetryOperations(subgroup)));
      // The parent has the same operations without regard to time reversal.
      expect(kinds(getSymmetryOperations(parent!))).toEqual(kinds(operations));
    });
  }
});
