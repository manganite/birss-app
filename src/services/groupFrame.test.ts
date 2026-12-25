import { describe, it, expect } from 'vitest';
import { POINT_GROUPS } from '../data/pointGroups';
import { getDefaultSetting, type Convention } from './conventionMapping';
import { getPolarDirections, getReferenceAxes } from './groupFrame';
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
