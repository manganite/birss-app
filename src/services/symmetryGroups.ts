/**
 * symmetryGroups.ts
 *
 * The magnetic point groups of the app as the `symcrys` package gives them: each app group key and
 * setting names one setting of a magnetic point group of the International Tables (`ITC_SETTINGS`),
 * and its operations are that setting's Cartesian operations, with their time reversal. Also 3x3
 * matrix algebra and the symbols of operations for display.
 *
 * The app's frames are Birss's (monoclinic z-unique, the trigonal/hexagonal secondary directions
 * 30° from ITC's): `ITC_SETTINGS` names, for each frame, the ITC setting with the same Cartesian
 * operations (x ∥ a, z ∥ c; hexagonal b at 120° from a), so that no frame is rotated here.
 *
 * @see docs/references/BIRSS-APP-CONVENTIONS-REFERENCE.md — axis / generator conventions
 *      (Steps 2–4) and birss-tables/table-nomenclature.md — per-group operators &
 *      generators σ(N)/σ'(N). Birss wins over ITC where they diverge.
 */

import { MagneticPointGroup, Setting } from 'symcrys';
// Comparison tolerances now live in one module (Wave-2 E6). EPSILON and AXIS_EPSILON are re-exported
// here so the many `import { EPSILON } from './symmetryGroups'` sites stay unchanged.
import { EPSILON, AXIS_EPSILON, CARDINAL_AXIS_EPSILON } from './tolerances';
export { EPSILON, AXIS_EPSILON };
/** Max per-component error when snapping a normalized axis to integer Miller indices. */
const MILLER_ERROR_THRESHOLD = 0.1;

export interface Matrix3x3 {
  m: number[][];
  isAntiUnitary?: boolean; // Combined with time reversal 1'
}

export const identity: Matrix3x3 = {
  m: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
};

export const inversion: Matrix3x3 = {
  m: [
    [-1, 0, 0],
    [0, -1, 0],
    [0, 0, -1],
  ],
};

// Rotation matrices
export function getRotationZ(angleDeg: number): Matrix3x3 {
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    m: [
      [c, -s, 0],
      [s, c, 0],
      [0, 0, 1],
    ],
  };
}

export function getRotationX(angleDeg: number): Matrix3x3 {
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    m: [
      [1, 0, 0],
      [0, c, -s],
      [0, s, c],
    ],
  };
}

export function getRotationY(angleDeg: number): Matrix3x3 {
  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return {
    m: [
      [c, 0, s],
      [0, 1, 0],
      [-s, 0, c],
    ],
  };
}

export function multiply(a: Matrix3x3, b: Matrix3x3): Matrix3x3 {
  const res = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 3; k++) {
        res[i][j] += a.m[i][k] * b.m[k][j];
      }
    }
  }
  return {
    m: res,
    isAntiUnitary: (a.isAntiUnitary || false) !== (b.isAntiUnitary || false),
  };
}

export function det(a: Matrix3x3): number {
  return (
    a.m[0][0] * (a.m[1][1] * a.m[2][2] - a.m[1][2] * a.m[2][1]) -
    a.m[0][1] * (a.m[1][0] * a.m[2][2] - a.m[1][2] * a.m[2][0]) +
    a.m[0][2] * (a.m[1][0] * a.m[2][1] - a.m[1][1] * a.m[2][0])
  );
}

export const timeReversal: Matrix3x3 = { ...identity, isAntiUnitary: true };

/**
 * The settings of each app group key, as the text form of the setting of `symcrys` with the same
 * Cartesian operations: `[0]` is the app's default (Birss) frame, `[n]` its setting `n + 1`, in the
 * order of `ALTERNATE_SETTINGS`. Read by `Setting.parse(MagneticPointGroup, text)`. Derived once
 * by comparing the closure of the app's former hand-curated generators with every setting of the
 * package (all 176 frames matched exactly); `operatorSet.reference.test.ts` holds the groups against
 * Birss's printed generators.
 */
export const ITC_SETTINGS: Record<string, readonly string[]> = {
  '1': ['1'],
  '2': ['1 1 2', '1 2 1'],
  '3': ['3'],
  '4': ['4'],
  '6': ['6'],
  '23': ['2 3'],
  '32': ['3 1 2', '3 2 1'],
  '222': ['2 2 2'],
  '422': ['4 2 2'],
  '432': ['4 3 2'],
  '622': ['6 2 2'],
  '-1': ['-1'],
  m: ['1 1 m', '1 m 1'],
  '2/m': ['1 1 2/m', '1 2/m 1'],
  mm2: ['m m 2', '2 m m', 'm 2 m'],
  mmm: ['2/m 2/m 2/m'],
  '-4': ['-4'],
  '4/m': ['4/m'],
  '4mm': ['4 m m'],
  '-42m': ['-4 2 m', '-4 m 2'],
  '4/mmm': ['4/m 2/m 2/m'],
  '-3': ['-3'],
  '3m': ['3 1 m', '3 m 1'],
  '-3m': ['-3 1 2/m', '-3 2/m 1'],
  '-6': ['-6'],
  '6/m': ['6/m'],
  '6mm': ['6 m m'],
  '-6m2': ['-6 2 m', '-6 m 2'],
  '6/mmm': ['6/m 2/m 2/m'],
  'm-3': ['2/m -3'],
  '-43m': ['-4 3 m'],
  'm-3m': ['4/m -3 2/m'],
  "11'": ["1 1'"],
  "-11'": ["-1 1'"],
  "21'": ["1 1 2 1'", "1 2 1 1'"],
  "m1'": ["1 1 m 1'", "1 m 1 1'"],
  "2/m1'": ["1 1 2/m 1'", "1 2/m 1 1'"],
  "2221'": ["2 2 2 1'"],
  "mm21'": ["m m 2 1'", "2 m m 1'", "m 2 m 1'"],
  "mmm1'": ["2/m 2/m 2/m 1'"],
  "41'": ["4 1'"],
  "-41'": ["-4 1'"],
  "4/m1'": ["4/m 1'"],
  "4221'": ["4 2 2 1'"],
  "4mm1'": ["4 m m 1'"],
  "-42m1'": ["-4 2 m 1'", "-4 m 2 1'"],
  "4/mmm1'": ["4/m 2/m 2/m 1'"],
  "31'": ["3 1'"],
  "-31'": ["-3 1'"],
  "321'": ["3 1 2 1'", "3 2 1 1'"],
  "3m1'": ["3 1 m 1'", "3 m 1 1'"],
  "-3m1'": ["-3 1 2/m 1'", "-3 2/m 1 1'"],
  "61'": ["6 1'"],
  "-61'": ["-6 1'"],
  "6/m1'": ["6/m 1'"],
  "6221'": ["6 2 2 1'"],
  "6mm1'": ["6 m m 1'"],
  "-6m21'": ["-6 2 m 1'", "-6 m 2 1'"],
  "6/mmm1'": ["6/m 2/m 2/m 1'"],
  "231'": ["2 3 1'"],
  "m-31'": ["2/m -3 1'"],
  "4321'": ["4 3 2 1'"],
  "-43m1'": ["-4 3 m 1'"],
  "m-3m1'": ["4/m -3 2/m 1'"],
  "-1'": ["-1'"],
  "2'": ["1 1 2'", "1 2' 1"],
  "m'": ["1 1 m'", "1 m' 1"],
  "2'/m'": ["1 1 2'/m'", "1 2'/m' 1"],
  "2/m'": ["1 1 2/m'", "1 2/m' 1"],
  "2'/m": ["1 1 2'/m", "1 2'/m 1"],
  "2'2'2": ["2' 2' 2", "2 2' 2'", "2' 2 2'"],
  "m'm'2": ["m' m' 2", "2 m' m'", "m' 2 m'"],
  "2'm'm": ["2' m' m", "m 2' m'", "m' m 2'"],
  "m'm'm'": ["2/m' 2/m' 2/m'"],
  "mmm'": ["2'/m 2'/m 2/m'", "2/m' 2'/m 2'/m", "2'/m 2/m' 2'/m"],
  "m'm'm": ["2'/m' 2'/m' 2/m", "2/m 2'/m' 2'/m'", "2'/m' 2/m 2'/m'"],
  "4'": ["4'"],
  "-4'": ["-4'"],
  "4'/m'": ["4'/m'"],
  "4/m'": ["4/m'"],
  "4'/m": ["4'/m"],
  "4'22'": ["4' 2 2'", "4' 2' 2"],
  "42'2'": ["4 2' 2'"],
  "4'mm'": ["4' m m'", "4' m' m"],
  "4m'm'": ["4 m' m'"],
  "-4'2m'": ["-4' 2 m'", "-4' m' 2"],
  "-4'm2'": ["-4' m 2'", "-4' 2' m"],
  "-42'm'": ["-4 2' m'", "-4 m' 2'"],
  "4/m'm'm'": ["4/m' 2/m' 2/m'"],
  "4/m'mm": ["4/m' 2'/m 2'/m"],
  "4'/mmm'": ["4'/m 2/m 2'/m'", "4'/m 2'/m' 2/m"],
  "4'/m'm'm": ["4'/m' 2/m' 2'/m", "4'/m' 2'/m 2/m'"],
  "4/mm'm'": ["4/m 2'/m' 2'/m'"],
  "-3'": ["-3'"],
  "32'": ["3 1 2'", "3 2' 1"],
  "3m'": ["3 1 m'", "3 m' 1"],
  "-3'm'": ["-3' 1 2/m'", "-3' 2/m' 1"],
  "-3'm": ["-3' 1 2'/m", "-3' 2'/m 1"],
  "-3m'": ["-3 1 2'/m'", "-3 2'/m' 1"],
  "6'": ["6'"],
  "-6'": ["-6'"],
  "6'/m'": ["6'/m'"],
  "6/m'": ["6/m'"],
  "6'/m": ["6'/m"],
  "6'22'": ["6' 2' 2", "6' 2 2'"],
  "62'2'": ["6 2' 2'"],
  "6'mm'": ["6' m' m", "6' m m'"],
  "6m'm'": ["6 m' m'"],
  "-6'2m'": ["-6' m' 2", "-6' 2 m'"],
  "-6'm2'": ["-6' 2' m", "-6' m 2'"],
  "-6m'2'": ["-6 2' m'", "-6 m' 2'"],
  "6/m'm'm'": ["6/m' 2/m' 2/m'"],
  "6/m'mm": ["6/m' 2'/m 2'/m"],
  "6'/m'mm'": ["6'/m' 2'/m' 2/m", "6'/m' 2/m 2'/m'"],
  "6'/mm'm": ["6'/m 2'/m 2/m'", "6'/m 2/m' 2'/m"],
  "6/mm'm'": ["6/m 2'/m' 2'/m'"],
  "m'-3'": ["2/m' -3'"],
  "4'32'": ["4' 3 2'"],
  "-4'3m'": ["-4' 3 m'"],
  "m'-3'm'": ["4/m' -3' 2/m'"],
  "m'-3'm": ["4'/m' -3' 2'/m"],
  "m-3m'": ["4'/m -3 2'/m'"],
};

/** The setting of `symcrys` of an app group key and setting number (1-based), or null for an
 * unknown key. A setting number the group does not have is its default frame, setting 1, as the
 * app has always read it. Parsed once per frame. */
const settingCache = new Map<string, Setting<MagneticPointGroup>>();
export function itcSetting(groupName: string, setting = 1): Setting<MagneticPointGroup> | null {
  const texts = ITC_SETTINGS[groupName];
  if (!texts) return null;
  const text = texts[setting - 1] ?? texts[0];
  let parsed = settingCache.get(text);
  if (!parsed) {
    parsed = Setting.parse(MagneticPointGroup, text);
    settingCache.set(text, parsed);
  }
  return parsed;
}

/** The magnetic point group of an app group key, or null for an unknown key. */
export function magneticGroup(groupName: string): MagneticPointGroup | null {
  return itcSetting(groupName)?.key() ?? null;
}

const groupCache = new Map<string, Matrix3x3[]>();
/** Bench/test-only: clear the group cache so a cold run can be measured. Results unaffected. */
export function _clearGroupCache(): void {
  groupCache.clear();
  settingCache.clear();
}

/**
 * The operations of an app group in a setting (1-based; setting 1 is the default frame), as
 * Cartesian matrices with their time reversal, or null for an unknown key. The same array for the
 * same frame, so that callers may key their own caches on it.
 */
export function getGroup(groupName: string, setting = 1): Matrix3x3[] | null {
  const itc = itcSetting(groupName, setting);
  if (!itc) return null;
  const cacheKey = itc.toString();
  const cached = groupCache.get(cacheKey);
  if (cached) return cached;
  const group = itc.cartesianOperations().map((op) => ({
    m: op.matrix().map((row) => [...row]),
    isAntiUnitary: op.timeReversal(),
  }));
  groupCache.set(cacheKey, group);
  return group;
}

export function isSameMatrix(a: Matrix3x3, b: Matrix3x3): boolean {
  if ((a.isAntiUnitary || false) !== (b.isAntiUnitary || false)) return false;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (Math.abs(a.m[i][j] - b.m[i][j]) > EPSILON) return false;
    }
  }
  return true;
}

/** Whether the group contains the inversion without time reversal. */
export function isCentrosymmetric(groupName: string): boolean {
  return magneticGroup(groupName)?.isCentrosymmetric() ?? false;
}

/** The family group (the crystal class) of a black-and-white group; null for a white or grey
 * group and for an unknown key. */
export function getParentGroup(groupName: string): string | null {
  const g = magneticGroup(groupName);
  return g?.kind === 'BlackWhite' ? g.crystalClass().toString() : null;
}

/** The symbols of the operations of the unitary subgroup of a black-and-white group, in the order
 * of `getSymmetryOperations`; null for a white or grey group and for an unknown key. */
export function getHalvingSubgroup(groupName: string): string[] | null {
  if (magneticGroup(groupName)?.kind !== 'BlackWhite') return null;
  const group = getGroup(groupName);
  if (!group) return null;
  return sortSymbols(group.filter((m) => !m.isAntiUnitary).map(formatMatrixSymbol));
}

// The SHG-consequence text lives in `propertyFlags.ts`: for the `432` family the ED tensor
// vanishes identically despite non-centrosymmetry, so the consequence is derived from the computed
// ED i-type form, which requires `tensorProjection` (a higher layer than this module).

/** An alternate setting of a group: its name in the app's (Birss) convention. Its frame is
 * `ITC_SETTINGS[group][n]`. */
export interface SettingDef {
  name: string;
}

export const ALTERNATE_SETTINGS: Record<string, SettingDef[]> = {
  // Phase 1 — Mechanism B (time-reversal-broken equivalence)
  // Labels are the distinct magnetic HM symbol for the alternate setting, derived from
  // each entry's own computed operations (getSymmetryOperations) — see B2.3 derivation
  // in WORKORDER-close-open-items.md; cross-checked for name collisions against the
  // canonical 122-group list (pointGroups.ts).
  "4'mm'": [{ name: "4'm'm" }],
  "4'22'": [{ name: "4'2'2" }],
  "4'/m'm'm": [{ name: "4'/m'mm'" }],
  "4'/mmm'": [{ name: "4'/mm'm" }],
  "6'mm'": [{ name: "6'm'm" }],
  "6'22'": [{ name: "6'2'2" }],
  "6'/m'mm'": [{ name: "6'/m'm'm" }],
  "6'/mm'm": [{ name: "6'/mmm'" }],

  // Phase 2 — Mechanism A (classical setting ambiguity)
  "-4'2m'": [{ name: "-4'm'2" }],
  "-4'm2'": [{ name: "-4'2'm" }],
  "-42'm'": [{ name: "-4m'2'" }],
  "32'": [{ name: "312'" }],
  "3m'": [{ name: "31m'" }],
  // -3'm, -3'm', -3m' (trigonal D3d family) — labels derived from each entry's own
  // operations, by the digit-insertion convention of the existing "-3m" -> "-31m"
  // pair: the mirror token's prime status is fixed per entry, only the disambiguating
  // digit changes (e.g. -3'm: mirror stays unprimed at both settings -> -3'1m).
  "-3'm": [{ name: "-3'1m" }],
  "-3'm'": [{ name: "-3'1m'" }],
  "-3m'": [{ name: "-31m'" }],
  // -6'2m', -6'm2', -6m'2' (hexagonal D3h family) — labels derived the same way,
  // using the slot convention confirmed against the existing "-6m2" -> "-62m" pair
  // (position 2 = the {150°,30°,y} mirror/2-fold family, position 3 = {120°,60°,x}).
  "-6'2m'": [{ name: "-6'm'2" }],
  "-6'm2'": [{ name: "-6'2'm" }],
  "-6m'2'": [{ name: "-62'm'" }],

  // Phase 2 — Orthorhombic axis orientation (3 settings)
  "2'2'2": [{ name: 'a-unique' }, { name: 'b-unique' }],
  "2'm'm": [{ name: 'a-unique' }, { name: 'b-unique' }],
  "m'm'2": [{ name: 'a-unique' }, { name: 'b-unique' }],
  "m'm'm": [{ name: 'a-unique' }, { name: 'b-unique' }],
  "mmm'": [{ name: 'a-unique' }, { name: 'b-unique' }],

  // Phase 2 — Monoclinic axis choice (z-unique Birss → b-unique ITC)
  "2'": [{ name: 'Second (b-unique, ITC)' }],
  "m'": [{ name: 'Second (b-unique, ITC)' }],
  "2'/m": [{ name: 'Second (b-unique, ITC)' }],
  "2'/m'": [{ name: 'Second (b-unique, ITC)' }],
  "2/m'": [{ name: 'Second (b-unique, ITC)' }],

  // --- B1: Type I (colourless) ---
  // Orthorhombic axis orientation (3 settings). 222 and mmm have no entry: all three
  // axes are symmetry-equivalent for them, so the rotated "settings" are byte-identical
  // to the Default and the selector would be spurious.
  mm2: [{ name: 'a-unique' }, { name: 'b-unique' }],
  // Monoclinic axis choice (z/c-unique Birss → b-unique ITC)
  '2': [{ name: 'Second (b-unique, ITC)' }],
  m: [{ name: 'Second (b-unique, ITC)' }],
  '2/m': [{ name: 'Second (b-unique, ITC)' }],
  // Mechanism A (classical setting ambiguity)
  '-42m': [{ name: '-4m2' }],
  '32': [{ name: '312' }],
  '3m': [{ name: '31m' }],
  '-3m': [{ name: '-31m' }],
  '-6m2': [{ name: '-62m' }],

  // --- B1: Type II (grey) — same transforms; ε preserved automatically ---
  // 2221' and mmm1' have no entry for the same reason as 222/mmm above.
  "mm21'": [{ name: 'a-unique' }, { name: 'b-unique' }],
  "21'": [{ name: 'Second (b-unique, ITC)' }],
  "m1'": [{ name: 'Second (b-unique, ITC)' }],
  "2/m1'": [{ name: 'Second (b-unique, ITC)' }],
  "-42m1'": [{ name: "-4m21'" }],
  "321'": [{ name: "3121'" }],
  "3m1'": [{ name: "31m1'" }],
  "-3m1'": [{ name: "-31m1'" }],
  "-6m21'": [{ name: "-62m1'" }],
};

export function getAlternateSettings(groupName: string): SettingDef[] | null {
  return ALTERNATE_SETTINGS[groupName] ?? null;
}

export function formatMatrixSymbol(m: Matrix3x3): string {
  const { m: mat, isAntiUnitary } = m;
  const tr = Math.round(mat[0][0] + mat[1][1] + mat[2][2]);
  const d = Math.round(det(m));
  const prime = isAntiUnitary ? "'" : '';
  let base = '';
  let axis = '';
  let sign = '';

  const formatAxis = (x: number, y: number, z: number): { label: string; nx: number; ny: number; nz: number } => {
    const max = Math.max(Math.abs(x), Math.abs(y), Math.abs(z));
    if (max < AXIS_EPSILON) return { label: '', nx: 0, ny: 0, nz: 0 };
    let nx = x / max;
    let ny = y / max;
    let nz = z / max;

    if (
      nx < -AXIS_EPSILON ||
      (Math.abs(nx) < AXIS_EPSILON && ny < -AXIS_EPSILON) ||
      (Math.abs(nx) < AXIS_EPSILON && Math.abs(ny) < AXIS_EPSILON && nz < -AXIS_EPSILON)
    ) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    if (
      Math.abs(nx - 1) < CARDINAL_AXIS_EPSILON &&
      Math.abs(ny) < CARDINAL_AXIS_EPSILON &&
      Math.abs(nz) < CARDINAL_AXIS_EPSILON
    )
      return { label: 'x', nx, ny, nz };
    if (
      Math.abs(nx) < CARDINAL_AXIS_EPSILON &&
      Math.abs(ny - 1) < CARDINAL_AXIS_EPSILON &&
      Math.abs(nz) < CARDINAL_AXIS_EPSILON
    )
      return { label: 'y', nx, ny, nz };
    if (
      Math.abs(nx) < CARDINAL_AXIS_EPSILON &&
      Math.abs(ny) < CARDINAL_AXIS_EPSILON &&
      Math.abs(nz - 1) < CARDINAL_AXIS_EPSILON
    )
      return { label: 'z', nx, ny, nz };

    if (Math.abs(nz) < CARDINAL_AXIS_EPSILON) {
      let angle = Math.round((Math.atan2(ny, nx) * 180) / Math.PI);
      if (angle < 0) angle += 180;
      if (angle === 180) angle = 0;
      return { label: `${angle}°`, nx, ny, nz };
    }

    let bestMult = 1;
    let minError = 100;
    for (let mult = 1; mult <= 6; mult++) {
      const err =
        Math.abs(nx * mult - Math.round(nx * mult)) +
        Math.abs(ny * mult - Math.round(ny * mult)) +
        Math.abs(nz * mult - Math.round(nz * mult));
      if (err < minError) {
        minError = err;
        bestMult = mult;
      }
    }

    if (minError < MILLER_ERROR_THRESHOLD) {
      const rx = Math.round(nx * bestMult);
      const ry = Math.round(ny * bestMult);
      const rz = Math.round(nz * bestMult);
      const formatNum = (n: number) => (n < 0 ? `-${Math.abs(n)}` : `${n}`);
      return { label: `[${formatNum(rx)}${formatNum(ry)}${formatNum(rz)}]`, nx, ny, nz };
    } else {
      const rx = Number(nx.toFixed(2));
      const ry = Number(ny.toFixed(2));
      const rz = Number(nz.toFixed(2));
      return { label: `[${rx},${ry},${rz}]`, nx, ny, nz };
    }
  };

  /** "⁺"/"⁻"/"" based on the sign of a dot product, using AXIS_EPSILON as the zero threshold. */
  const signFromDot = (dot: number): string => {
    if (dot > AXIS_EPSILON) return '⁺';
    if (dot < -AXIS_EPSILON) return '⁻';
    return '';
  };

  /**
   * Pick the first of three candidate axis columns that has any component above AXIS_EPSILON,
   * falling back to the last. Shared by the 2-fold-rotation (columns of M+I) and the mirror-normal
   * (columns of I−M) extraction, which differ only in how the columns are built.
   */
  const firstSupported = (
    col0: [number, number, number],
    col1: [number, number, number],
    col2: [number, number, number],
  ): [number, number, number] => {
    const hasSupport = (v: [number, number, number]) =>
      Math.abs(v[0]) > AXIS_EPSILON || Math.abs(v[1]) > AXIS_EPSILON || Math.abs(v[2]) > AXIS_EPSILON;
    if (hasSupport(col0)) return col0;
    if (hasSupport(col1)) return col1;
    return col2;
  };

  if (d === 1) {
    if (tr === 3) return '1' + prime;
    if (tr === 2) base = '6';
    if (tr === 1) base = '4';
    if (tr === 0) base = '3';
    if (tr === -1) base = '2';

    if (base === '2') {
      // 2-fold axis: the eigenvector for eigenvalue +1, read off a supported column of M+I.
      const [ax, ay, az] = firstSupported(
        [mat[0][0] + 1, mat[1][0], mat[2][0]],
        [mat[0][1], mat[1][1] + 1, mat[2][1]],
        [mat[0][2], mat[1][2], mat[2][2] + 1],
      );
      axis = formatAxis(ax, ay, az).label;
    } else {
      const vx = mat[2][1] - mat[1][2];
      const vy = mat[0][2] - mat[2][0];
      const vz = mat[1][0] - mat[0][1];
      const result = formatAxis(vx, vy, vz);
      axis = result.label;

      const dot = vx * result.nx + vy * result.ny + vz * result.nz;
      sign = signFromDot(dot);
    }
  } else {
    if (tr === -3) return '-1' + prime;
    if (tr === -2) base = '-6';
    if (tr === -1) base = '-4';
    if (tr === 0) base = '-3';
    if (tr === 1) base = 'm';

    if (base === 'm') {
      // Mirror normal: the eigenvector for eigenvalue −1, read off a supported column of I−M.
      const [ax, ay, az] = firstSupported(
        [1 - mat[0][0], -mat[1][0], -mat[2][0]],
        [-mat[0][1], 1 - mat[1][1], -mat[2][1]],
        [-mat[0][2], -mat[1][2], 1 - mat[2][2]],
      );
      axis = formatAxis(ax, ay, az).label;
    } else {
      const vx = -(mat[2][1] - mat[1][2]);
      const vy = -(mat[0][2] - mat[2][0]);
      const vz = -(mat[1][0] - mat[0][1]);
      const result = formatAxis(vx, vy, vz);
      axis = result.label;

      const dot = vx * result.nx + vy * result.ny + vz * result.nz;
      sign = signFromDot(dot);
    }
  }

  return `${base}${axis ? '_' + axis : ''}${sign}${prime}`;
}

const SYMBOL_ORDER = ['1', '-1', '2', '3', '4', '6', '-3', '-4', '-6', 'm'];

function sortSymbols(symbols: string[]): string[] {
  return symbols.sort((a, b) => {
    const getBase = (s: string) => s.replace(/_.*$/, '').replace(/[⁺⁻']/g, '');
    const baseA = getBase(a);
    const baseB = getBase(b);
    const idxA = SYMBOL_ORDER.indexOf(baseA);
    const idxB = SYMBOL_ORDER.indexOf(baseB);
    if (idxA !== idxB) return idxA - idxB;

    const getAxis = (s: string) => {
      const match = s.match(/_([a-z[\]0-9-°]+)/);
      return match ? match[1] : '';
    };
    const axisA = getAxis(a);
    const axisB = getAxis(b);
    if (axisA !== axisB) return axisA.localeCompare(axisB);

    const getSign = (s: string) => {
      if (s.includes('⁺')) return 1;
      if (s.includes('⁻')) return -1;
      return 0;
    };
    const signA = getSign(a);
    const signB = getSign(b);
    if (signA !== signB) return signB - signA;

    const primeA = a.includes("'") ? 1 : 0;
    const primeB = b.includes("'") ? 1 : 0;
    return primeA - primeB;
  });
}

export function getSymmetryOperations(groupName: string, setting?: number): string[] {
  const group = getGroup(groupName, setting);
  if (!group) return [];
  return sortSymbols(group.map(formatMatrixSymbol));
}

/**
 * The generators that ITC select for the default setting of a group (Vol. A, "Generators selected"), as
 * symbols of `getSymmetryOperations`: those of the crystal class, each with the time reversal that the
 * group combines with it, and time reversal itself last in a grey group. For `1` the identity.
 */
export function getItcGeneratorSymbols(groupName: string): string[] {
  const itc = itcSetting(groupName);
  const group = getGroup(groupName);
  if (!itc || !group) return [];
  // The package gives the generators in the lattice basis only; their Cartesian matrices are those of
  // the same operations in `cartesianOperations()`, which is in the order of `operations()`.
  const operations = itc.operations();
  const symbols = itc
    .generators()
    .map((generator) => formatMatrixSymbol(group[operations.findIndex((op) => op.equals(generator))]));
  return symbols.length > 0 ? symbols : [formatMatrixSymbol(identity)];
}
