import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { splitRow } from '../services/testUtils/birssTableParsers';
import { CRYSTAL_SYSTEMS, MONOCLINIC_B_UNIQUE } from './crystalSystems';

/**
 * `crystalSystems.ts` against the vendored print anchor `docs/references/ITC-table-2.1.1.1-crystal-systems.md`,
 * in the app's conventions.
 */

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ref = (name: string) => readFileSync(path.resolve(__dirname, '../../docs/references', name), 'utf8');

// ---------------------------------------------------------------------------------------------
// Parse ITC Table 2.1.1.1 (free parameters + Bravais lattices per crystal system, app rows).
// ---------------------------------------------------------------------------------------------
const GREEK: Record<string, string> = { alpha: 'α', beta: 'β', gamma: 'γ' };
const normParam = (s: string) => GREEK[s] ?? s;
const dropParens = (s: string) => s.replace(/\([^)]*\)/g, ' ');

function parse2111(): Record<string, { freeParams: string[]; bravais: string[] }> {
  const rows: { system: string; restrictions: string; params: string; bravais: string }[] = [];
  let system = '';
  for (const line of ref('ITC-table-2.1.1.1-crystal-systems.md').split('\n')) {
    if (!line.startsWith('|')) continue;
    const f = splitRow(line);
    if (f.length < 9) continue;
    if (f[1] === 'Crystal family' || /^:?-+:?$/.test(f[1])) continue;
    if (f[3]) system = f[3];
    rows.push({ system, restrictions: f[6], params: f[7], bravais: f[8] });
  }
  const parseRow = (r: { params: string; bravais: string }) => ({
    freeParams: dropParens(r.params)
      .split(',')
      .map((s) => normParam(s.trim()))
      .filter(Boolean),
    bravais: dropParens(r.bravais)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  });
  const bySystem: Record<string, { freeParams: string[]; bravais: string[] }> = {};
  for (const r of rows) {
    // App-relevant row per system: monoclinic c-unique; trigonal hexagonal-axes (hP, params a,c).
    if (r.system === 'Monoclinic' && !/c-unique/.test(r.restrictions)) continue;
    if (r.system === 'Trigonal' && !/hP/.test(r.bravais)) continue;
    if (!bySystem[r.system]) bySystem[r.system] = parseRow(r);
  }
  return bySystem;
}
const ITC2111 = parse2111();

describe('crystalSystems.ts drift vs ITC Table 2.1.1.1', () => {
  it('covers the 7 crystal systems', () => {
    expect(Object.keys(CRYSTAL_SYSTEMS).sort()).toEqual([
      'Cubic',
      'Hexagonal',
      'Monoclinic',
      'Orthorhombic',
      'Tetragonal',
      'Triclinic',
      'Trigonal',
    ]);
  });
  for (const system of Object.keys(CRYSTAL_SYSTEMS)) {
    it(`${system}: free parameters and Bravais lattices match the reference`, () => {
      const itc = ITC2111[system];
      expect(itc, `no parsed 2.1.1.1 row for ${system}`).toBeDefined();
      expect(CRYSTAL_SYSTEMS[system].freeParams).toEqual(itc!.freeParams);
      expect(CRYSTAL_SYSTEMS[system].bravais).toEqual(itc!.bravais);
    });
  }

  it('Monoclinic, b-unique: the free angle of the printed row', () => {
    const row = ref('ITC-table-2.1.1.1-crystal-systems.md')
      .split('\n')
      .find((line) => /b-unique/.test(line) && line.startsWith('| Monoclinic'))!;
    expect(splitRow(row)[6]).toBe('b-unique setting: alpha = gamma = 90 deg');
    expect(splitRow(row)[7]).toContain('beta');
    expect(MONOCLINIC_B_UNIQUE.restrictions).toContain('α = γ = 90°');
    expect(MONOCLINIC_B_UNIQUE.freeParams).toEqual(['a', 'b', 'c', 'β']);
  });
});
