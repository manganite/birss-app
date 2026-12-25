/**
 * linalg.ts -- shared 3x3 rotation / matmul primitives (numeric `number[][]` and symbolic `TrigPoly`)
 * used by BOTH SHG pipelines.
 *
 * Wave-2 E3 extraction (audit H3): the numeric rotations + `mat3mul` and the symbolic rotations +
 * `trigMat3Mul` were duplicated across the two projection modules; they live here now. The field-pair
 * outer-product builder that also lived here (`multiplyLinear` / `multiplyLinearSym`) was collapsed
 * into the single generic `computeShg` core in tensorProjection.ts by E8 and removed. The
 * Float64Array flat-op hot path in tensorForms.ts (PR #91) is intentionally NOT routed through here.
 */
import { type TrigPoly, trigConst, trigCos, trigSin, trigScale, trigAdd, trigMul, TRIG_ZERO } from './trigPoly';

const DEG = Math.PI / 180;

// ---- numeric (number[][]) rotations + 3x3 multiply ----

export function rotX(deg: number): number[][] {
  const c = Math.cos(deg * DEG),
    s = Math.sin(deg * DEG);
  return [
    [1, 0, 0],
    [0, c, -s],
    [0, s, c],
  ];
}

export function rotY(deg: number): number[][] {
  const c = Math.cos(deg * DEG),
    s = Math.sin(deg * DEG);
  return [
    [c, 0, s],
    [0, 1, 0],
    [-s, 0, c],
  ];
}

export function rotZ(deg: number): number[][] {
  const c = Math.cos(deg * DEG),
    s = Math.sin(deg * DEG);
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}

export function mat3mul(A: number[][], B: number[][]): number[][] {
  const R: number[][] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) R[i][j] += A[i][k] * B[k][j];
  return R;
}

// ---- symbolic (TrigPoly[][]) rotations + 3x3 multiply ----

export type TrigMat3 = TrigPoly[][];

export function trigMat3Mul(A: TrigMat3, B: TrigMat3): TrigMat3 {
  const R: TrigMat3 = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => TRIG_ZERO));
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++) {
      let sum = TRIG_ZERO;
      for (let k = 0; k < 3; k++) sum = trigAdd(sum, trigMul(A[i][k], B[k][j]));
      R[i][j] = sum;
    }
  return R;
}

export function numToTrigMat3(m: number[][]): TrigMat3 {
  return m.map((row) => row.map((v) => trigConst(v)));
}

export function symRotX(): TrigMat3 {
  const c = trigCos('phiX'),
    s = trigSin('phiX');
  const one = trigConst(1),
    zero = TRIG_ZERO,
    ns = trigScale(s, -1);
  return [
    [one, zero, zero],
    [zero, c, ns],
    [zero, s, c],
  ];
}

export function symRotY(): TrigMat3 {
  const c = trigCos('phiY'),
    s = trigSin('phiY');
  const one = trigConst(1),
    zero = TRIG_ZERO,
    ns = trigScale(s, -1);
  return [
    [c, zero, s],
    [zero, one, zero],
    [ns, zero, c],
  ];
}

export function symRotZ(): TrigMat3 {
  const c = trigCos('psi'),
    s = trigSin('psi');
  const one = trigConst(1),
    zero = TRIG_ZERO,
    ns = trigScale(s, -1);
  return [
    [c, ns, zero],
    [s, c, zero],
    [zero, zero, one],
  ];
}
