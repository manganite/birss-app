import { describe, it, expect } from 'vitest';
import { POINT_GROUPS } from '../data/pointGroups';
import { getDefaultSetting, type Convention } from './conventionMapping';
import { getFullSymbol, getPolarDirections, getReferenceAxes } from './groupFrame';
import { getGroup, getSymmetryOperations } from './symmetryGroups';

/**
 * What the dialog says about a frame, against the operations that it lists beside it: for each of the
 * 122 groups in the frame of either convention. The directions come from `symcrys`, which holds them
 * against print itself; here they must belong to the frame shown.
 */

/** Parse an ITC direction index string (brackets stripped) into 3 linear-in-(u,v,w) index coeffs.
 * Coefficients are single-digit; a `0` index is always the constant 0 (never `0*var`). */
function parseIndices(s: string): { u: number; v: number; w: number; c: number }[] {
  const toks: { u: number; v: number; w: number; c: number }[] = [];
  let i = 0;
  while (i < s.length && toks.length < 3) {
    let sign = 1;
    if (s[i] === '-') {
      sign = -1;
      i++;
    }
    let coeff = 1,
      cst = 0,
      isConst = false;
    if (/[0-9]/.test(s[i])) {
      const d = Number(s[i]);
      i++;
      if (d !== 0 && i < s.length && /[uvw]/.test(s[i])) {
        coeff = d;
      } else {
        cst = d;
        isConst = true;
      }
    }
    const t = { u: 0, v: 0, w: 0, c: 0 };
    if (!isConst && i < s.length && /[uvw]/.test(s[i])) {
      t[s[i] as 'u' | 'v' | 'w'] = sign * coeff;
      i++;
    } else {
      t.c = sign * cst;
    }
    toks.push(t);
  }
  if (toks.length !== 3) throw new Error(`parseIndices: "${s}" did not yield 3 indices`);
  return toks;
}

/** Instantiate a direction string (e.g. "[u2uw]" or "[1-10]") to a hex/crystal index triple, using
 * generic (u,v,w) for families. */
function toIndexTriple(dir: string, U = 3, V = 1, W = 2): [number, number, number] {
  const inner = dir.replace(/[[\]]/g, '');
  const t = parseIndices(inner);
  return t.map((x) => x.u * U + x.v * V + x.w * W + x.c) as [number, number, number];
}

const SQRT3_2 = Math.sqrt(3) / 2;
/** Crystallographic index triple -> Cartesian direction. Hexagonal/trigonal uses a1||x, a2 at 120 deg,
 * c||z (c/a is irrelevant to every polar test here). Other systems use orthonormal axes. */
function toCartesian(system: string, [u, v, w]: [number, number, number]): [number, number, number] {
  if (system === 'Trigonal' || system === 'Hexagonal') return [u - v / 2, v * SQRT3_2, w];
  return [u, v, w];
}

const applyMat = (m: number[][], d: number[]): number[] =>
  [0, 1, 2].map((i) => m[i][0] * d[0] + m[i][1] * d[1] + m[i][2] * d[2]);

/** A direction is polar iff no group operation sends it to its negative. */
function isPolarByOps(ops: { m: number[][] }[], d: number[]): boolean {
  for (const g of ops) {
    const gd = applyMat(g.m, d);
    if (gd.every((x, i) => Math.abs(x + d[i]) < 1e-9)) return false;
  }
  return true;
}

/** Vectors that span the directions of a set: `[u0w]` gives a and c. */
const spanOf = (system: string, dir: string) =>
  [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ]
    .map(([u, v, w]) => toCartesian(system, toIndexTriple(dir, u, v, w)))
    .filter((v) => Math.hypot(...v) > 1e-9);

const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** Whether v lies in the line or the plane that the vectors span. */
function isInSpan(span: number[][], v: number[]): boolean {
  const normal = span.map((s) => cross(span[0], s)).find((n) => Math.hypot(...n) > 1e-9);
  if (!normal) return Math.hypot(...cross(span[0], v)) < 1e-9;
  return Math.abs(normal[0] * v[0] + normal[1] * v[1] + normal[2] * v[2]) < 1e-9;
}

/** The part of v that the matrix reverses: the mean of (-m)^k v over a period of 12. */
function reversedPart(m: number[][], v: number[]): number[] {
  let term = v;
  const sum = [0, 0, 0];
  for (let k = 0; k < 12; k++) {
    term.forEach((x, i) => (sum[i] += x / 12));
    term = applyMat(m, term).map((x) => -x);
  }
  return sum;
}

const FRAMES = POINT_GROUPS.flatMap(({ name, crystalSystem }) =>
  (['birss', 'itc'] as Convention[]).map((convention) => ({
    name,
    crystalSystem,
    convention,
    setting: getDefaultSetting(name, convention),
  })),
);

describe('the frame of the operations dialog', () => {
  it('parseIndices handles compact ITC patterns', () => {
    expect(toIndexTriple('[u2uw]', 1, 0, 3)).toEqual([1, 2, 3]);
    expect(toIndexTriple('[-u0w]', 1, 0, 3)).toEqual([-1, 0, 3]);
    expect(toIndexTriple('[0-vw]', 0, 1, 3)).toEqual([0, -1, 3]);
    expect(toIndexTriple('[-2-10]')).toEqual([-2, -1, 0]);
    expect(toIndexTriple('[1-10]')).toEqual([1, -1, 0]);
  });

  it.each(FRAMES)('$name ($convention): an operation of the list lies along each reference axis', (frame) => {
    const axes = getReferenceAxes(frame.name, frame.setting)!;
    const listed = getSymmetryOperations(frame.name, frame.setting);
    if (axes === 'any') {
      expect(frame.crystalSystem).toBe('Triclinic');
      return;
    }
    for (const axis of axes.split(', ')) {
      // The class -6 has no -3: the entry of the vendored table is not what the book prints (3//z).
      const [element, direction] = (frame.name.startsWith('-6') ? axis.replace('-3', '3') : axis).split('//');
      const symbol = `${element === '-2' ? 'm' : element}_${direction}`;
      expect(
        listed.some((op) => op.replace(/[⁺⁻']/g, '') === symbol),
        `${symbol} in ${listed.join(' ')}`,
      ).toBe(true);
    }
  });

  it.each(FRAMES)('$name ($convention): the polar and nonpolar directions are those of the operations', (frame) => {
    const ops = getGroup(frame.name, frame.setting)!;
    const cart = (dir: string) => toCartesian(frame.crystalSystem, toIndexTriple(dir));
    const directions = getPolarDirections(frame.name, frame.setting);
    const hasInversion = !isPolarByOps(ops, [0.31, 0.47, 0.83]);
    expect(directions === null).toBe(hasInversion);
    if (!directions) return;
    for (const dir of directions.axes) expect(isPolarByOps(ops, cart(dir)), dir).toBe(true);
    for (const dir of directions.nonpolar.flat()) expect(isPolarByOps(ops, cart(dir)), dir).toBe(false);
    // Complete: what an operation reverses lies in one of the sets listed.
    const sets = directions.nonpolar.flat().map((dir) => spanOf(frame.crystalSystem, dir));
    for (const g of ops) {
      const v = reversedPart(g.m, [0.31, 0.47, 0.83]);
      if (Math.hypot(...v) < 1e-9) continue;
      expect(
        sets.some((set) => isInSpan(set, v)),
        `${v}`,
      ).toBe(true);
    }
  });

  it("the full symbol is that of the frame shown: 2, m'm'm and 6'/mm'm", () => {
    expect(getFullSymbol('2', 'birss')).toBe('1 1 2');
    expect(getFullSymbol("2/m1'", 'birss')).toBe("1 1 2/m 1'");
    expect(getFullSymbol('2', 'itc')).toBe('1 2 1');
    expect(getFullSymbol("m'm'm", 'birss')).toBe("2'/m' 2'/m' 2/m");
    expect(getFullSymbol("m'm'm", 'itc')).toBe("2/m 2'/m' 2'/m'");
    expect(getFullSymbol("6'/mm'm", 'itc')).toBe("6'/m 2'/m 2/m'");
    // For the other groups the two sources agree to the letter, each in its own frame.
    const differing = POINT_GROUPS.filter(({ name }) => getFullSymbol(name, 'birss') !== getFullSymbol(name, 'itc'));
    expect(differing.map((g) => g.name).filter((name) => !["m'm'm", "6'/mm'm"].includes(name))).toEqual(
      POINT_GROUPS.filter((g) => g.crystalSystem === 'Monoclinic').map((g) => g.name),
    );
  });

  it("the groups that Birss refers to other axes: 2'm'm, -4'm2', -6'2m'", () => {
    expect(getReferenceAxes("2'm'm")).toBe('-2//y, -2//z');
    expect(getPolarDirections("2'm'm")).toEqual({ axes: ['[100]'], nonpolar: [['[0vw]']] });
    expect(getReferenceAxes("-4'm2'")).toBe('-4//z, -2//y');
    expect(getReferenceAxes("-6'2m'")).toBe('3//z, -2//x');
  });

  it('3m: the mirror planes are normal to y in the frame of Birss, to x in that of ITC', () => {
    expect(getReferenceAxes('3m', 1)).toBe('3//z, -2//y');
    expect(getReferenceAxes('3m', 2)).toBe('3//z, -2//x');
    expect(getPolarDirections('3m', 1)!.nonpolar).toEqual([['[1-10]', '[120]', '[-2-10]']]);
    expect(getPolarDirections('3m', 2)!.nonpolar).toEqual([['[100]', '[010]', '[-1-10]']]);
  });
});
