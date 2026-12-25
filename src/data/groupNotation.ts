/**
 * groupNotation.ts — supplementary Birss/ITC notation for the point-group explorer popup.
 *
 * `REFERENCE_AXES` and `TABLE_4A_CLASS_LETTERS` are transcribed from `birss-tables/table-4a.md`; the guard
 * tests in `groupNotation.test.ts` re-parse that table at test time and assert that the maps equal it entry
 * for entry. Never derive them from the app's own output. The full and Shubnikov symbols come from the
 * package (`groupFrame.getFullSymbol`, `symmetryGroups.getShubnikovSymbol`).
 *
 * Notation: app group keys keep the inversion bar on the cubic 3 (`m-3`, `m'-3'm'`) where the
 * Birss tables print a bare `m3` — see `birss-tables/table-nomenclature.md` ("App notation
 * conventions"), which is the app's canonical notation reference and reconciles the two.
 */

import { TABLE7_BW_ROWS } from './table7Data';
import { BOOK_ERROR_WARNING } from '../services/conventionMapping';
import type { GroupType, Parity, TimeParity, GroupKey } from '../types';

/**
 * Birss orientation of reference axes for each of the 32 classical symmetry classes, keyed by the
 * app classical group key. `//` denotes a parallel axis; `any` means unconstrained.
 *
 * Source: `birss-tables/table-4a.md` ("Orientation of reference axes" column). The two cubic
 * centrosymmetric rows are printed there as `m3`/`m3m`; they are keyed here under the app's
 * `m-3`/`m-3m` per the app notation convention (values are unchanged).
 */
export const REFERENCE_AXES: Record<string, string> = {
  '1': 'any',
  '-1': 'any',
  '2': '2//z',
  m: '-2//z',
  '2/m': '2//z',
  '222': '2//x, 2//y',
  mm2: '-2//x, -2//y',
  mmm: '2//x, 2//y',
  '4': '4//z',
  '-4': '-4//z',
  '4/m': '4//z',
  '422': '4//z, 2//y',
  '4mm': '4//z, -2//y',
  '-42m': '-4//z, 2//y',
  '4/mmm': '4//z, 2//y',
  '3': '3//z',
  '-3': '-3//z',
  '32': '3//z, 2//y',
  '3m': '3//z, -2//y',
  '-3m': '3//z, 2//y',
  '6': '6//z',
  '-6': '3//z',
  '6/m': '6//z',
  '622': '6//z, 2//y',
  '6mm': '6//z, -2//y',
  '-6m2': '3//z, -2//y',
  '6/mmm': '6//z, 2//y',
  '23': '2//x, 2//y',
  'm-3': '2//x, 2//y',
  '432': '4//x, 4//y',
  '-43m': '-4//x, -4//y',
  'm-3m': '4//x, 4//y',
};

/** The 32 classical symmetry-class keys (also the `REFERENCE_AXES` keys). */
const CLASSICAL_CLASSES = new Set(Object.keys(REFERENCE_AXES));

/**
 * The three "bracketed" (rotated-setting) magnetic groups whose primed HM symbol is written in a
 * rotated axis frame, so plain prime-stripping yields a re-ordered string that is not the classical
 * family key. Each maps to its classical family (the Schoenflies parent's app key): `2'm'm` =
 * C₂ᵥ(Cₛ) → `mm2`, `-4'm2'` = D₂d(C₂ᵥ) → `-42m`, `-6'2m'` = D₃ₕ(D₃) → `-6m2`. Flagged as
 * "bracketed: rotated setting" in `birss-tables/table-nomenclature.md`.
 */
const BRACKETED_FAMILY: Record<string, string> = {
  '2mm': 'mm2',
  '-4m2': '-42m',
  '-62m': '-6m2',
};

/**
 * The classical symmetry-class family of any of the 122 magnetic point groups — the key into
 * `REFERENCE_AXES`. Type I: the group itself. Type II (grey): the group without its trailing `1'`.
 * Type III (black-and-white): the group with all time-reversal primes stripped (with the three
 * bracketed rotated-setting groups remapped to their classical family).
 */
export function getFamilyClass(name: string): string {
  if (!name.includes("'")) return name; // Type I — classical group is itself
  if (name.endsWith("1'")) {
    const parent = name.slice(0, -2);
    if (CLASSICAL_CLASSES.has(parent)) return parent; // Type II grey — parent + 1'
  }
  const stripped = name.replace(/'/g, ''); // Type III — strip time-reversal primes
  return BRACKETED_FAMILY[stripped] ?? stripped;
}

/** The Birss symbol-class letter (A–U) a classical symmetry class maps to, per tensor type. `null`
 * = the table prints `-` for that type (the tensor vanishes identically for the class). */
export interface ClassLetters {
  polarEven: string | null;
  axialEven: string | null;
  polarOdd: string | null;
  axialOdd: string | null;
}

/**
 * Birss Table 4a, columns "Polar/Axial tensor of even/odd rank" (columns 3–6): the symbol-class
 * letter each of the 32 classical symmetry classes maps to, per tensor type. Keyed by the app
 * classical class key (cubic `m3`/`m3m` printed in the table are keyed here as `m-3`/`m-3m`).
 *
 * Source: `birss-tables/table-4a.md`. Re-parsed and compared entry-for-entry by the anti-drift
 * guard in `groupNotation.test.ts`.
 */
export const TABLE_4A_CLASS_LETTERS: Record<string, ClassLetters> = {
  '1': { polarEven: 'A', axialEven: 'A', polarOdd: 'A', axialOdd: 'A' },
  '-1': { polarEven: 'A', axialEven: null, polarOdd: null, axialOdd: 'A' },
  '2': { polarEven: 'B', axialEven: 'B', polarOdd: 'B', axialOdd: 'B' },
  m: { polarEven: 'B', axialEven: 'C', polarOdd: 'C', axialOdd: 'B' },
  '2/m': { polarEven: 'B', axialEven: null, polarOdd: null, axialOdd: 'B' },
  '222': { polarEven: 'D', axialEven: 'D', polarOdd: 'D', axialOdd: 'D' },
  mm2: { polarEven: 'D', axialEven: 'E', polarOdd: 'E', axialOdd: 'D' },
  mmm: { polarEven: 'D', axialEven: null, polarOdd: null, axialOdd: 'D' },
  '4': { polarEven: 'F', axialEven: 'F', polarOdd: 'F', axialOdd: 'F' },
  '-4': { polarEven: 'F', axialEven: 'G', polarOdd: 'G', axialOdd: 'F' },
  '4/m': { polarEven: 'F', axialEven: null, polarOdd: null, axialOdd: 'F' },
  '422': { polarEven: 'H', axialEven: 'H', polarOdd: 'H', axialOdd: 'H' },
  '4mm': { polarEven: 'H', axialEven: 'I', polarOdd: 'I', axialOdd: 'H' },
  '-42m': { polarEven: 'H', axialEven: 'J', polarOdd: 'J', axialOdd: 'H' },
  '4/mmm': { polarEven: 'H', axialEven: null, polarOdd: null, axialOdd: 'H' },
  '3': { polarEven: 'K', axialEven: 'K', polarOdd: 'K', axialOdd: 'K' },
  '-3': { polarEven: 'K', axialEven: null, polarOdd: null, axialOdd: 'K' },
  '32': { polarEven: 'L', axialEven: 'L', polarOdd: 'L', axialOdd: 'L' },
  '3m': { polarEven: 'L', axialEven: 'M', polarOdd: 'M', axialOdd: 'L' },
  '-3m': { polarEven: 'L', axialEven: null, polarOdd: null, axialOdd: 'L' },
  '6': { polarEven: 'N', axialEven: 'N', polarOdd: 'N', axialOdd: 'N' },
  '-6': { polarEven: 'N', axialEven: 'O', polarOdd: 'O', axialOdd: 'N' },
  '6/m': { polarEven: 'N', axialEven: null, polarOdd: null, axialOdd: 'N' },
  '622': { polarEven: 'P', axialEven: 'P', polarOdd: 'P', axialOdd: 'P' },
  '6mm': { polarEven: 'P', axialEven: 'Q', polarOdd: 'Q', axialOdd: 'P' },
  '-6m2': { polarEven: 'P', axialEven: 'R', polarOdd: 'R', axialOdd: 'P' },
  '6/mmm': { polarEven: 'P', axialEven: null, polarOdd: null, axialOdd: 'P' },
  '23': { polarEven: 'S', axialEven: 'S', polarOdd: 'S', axialOdd: 'S' },
  'm-3': { polarEven: 'S', axialEven: null, polarOdd: null, axialOdd: 'S' },
  '432': { polarEven: 'T', axialEven: 'T', polarOdd: 'T', axialOdd: 'T' },
  '-43m': { polarEven: 'T', axialEven: 'U', polarOdd: 'U', axialOdd: 'T' },
  'm-3m': { polarEven: 'T', axialEven: null, polarOdd: null, axialOdd: 'T' },
};

/**
 * The Birss symbol-class letter for a group's tensor of the given parity and rank, via its classical
 * family (`getFamilyClass`) and Table 4a. Even rank (0, 2, 4) reads the even-rank column, odd rank
 * (1, 3) the odd-rank column — rank 0 uses the even-rank letter, following the table's even/odd
 * split. Returns `null` when the class prints `-` (no allowed form of that type). This is the
 * classical-family lookup (Table 4a); the magnetic i/c reassignment (Table 7) is not applied.
 */
export function getClassLetter(name: GroupKey, parity: Parity, rank: number): string | null {
  const row = TABLE_4A_CLASS_LETTERS[getFamilyClass(name)];
  if (!row) return null;
  const even = rank % 2 === 0;
  if (parity === 'polar') return even ? row.polarEven : row.polarOdd;
  return even ? row.axialEven : row.axialOdd;
}

/**
 * Whether the classical Table-4a lookup chain (`getFamilyClass` → `getClassLetter`) determines the
 * displayed tensor form. True for time-even (i) tensors of any group — primes act only spatially,
 * so an i-tensor reduces to its classical family class — and for all Type I groups, which have no
 * antiunitary elements (so c coincides with i). For c-tensors of magnetic (Type II/III) groups
 * Birss's lookup instead runs via Table 7 (magnetic classes); that chain is rendered by
 * `getTable7Chain` (Type III) or as the grey-group tail (Type II). This gate still selects which
 * breadcrumb branch renders: the classical letter / "no allowed form" tail would contradict the
 * computed form for those cases.
 */
export function classicalChainApplies(groupType: GroupType, timeParity: TimeParity): boolean {
  return timeParity === 'i' || groupType === 'I';
}

// --- Table-7 lookup chain for magnetic c-tensors (Type III) -------------------------------------
// Alternate-setting source spellings -> Table-4a family key (strip brackets + primes first). Mirrors
// the Table-7 guard's familyKeyOf; `-6m2`/`-42m`/`mm2` etc. are already 4a keys.
const T7_ALT_TO_4A: Record<string, string> = {
  m2m: 'mm2',
  '2mm': 'mm2',
  '-4m2': '-42m',
  '-62m': '-6m2',
  m3: 'm-3',
  m3m: 'm-3m',
};
const t7FamilyKey = (sym: string) => {
  const s = sym.replace(/[()']/g, '');
  return T7_ALT_TO_4A[s] ?? s;
};

// Human transform label for a bracketed (rotated-setting) source group, keyed by its printed symbol.
const T7_TRANSFORM_LABEL: Record<string, string> = {
  m2m: 'z↔y permutation',
  '2mm': 'z↔x permutation',
  "2'm'm": 'z↔x permutation',
  '-4m2': 'Rz(45°)',
  '-42m': 'Rz(45°)',
  "-4'm2'": 'Rz(45°)',
  '-62m': 'Rz(30°)',
  "-6'2m'": 'Rz(30°)',
};

/**
 * The Table-7 lookup chain that determines a magnetic (Type III) group's c-tensor form (Birss's
 * cross-formula, verified in `table7Ranks0124.reference.test.ts`). Makes the parity crossover, the
 * associated classical source group A/B (with any rotated-setting badge), the Table-4a column read,
 * the class letter, and the final rank table row explicit for the breadcrumb.
 */
export interface Table7Chain {
  /** the Table-7 c-column, e.g. `c-Polar-even` (derived from parity + rank) */
  column: string;
  source: 'A' | 'B';
  /** associated classical group symbol as printed in Table 7 (brackets stripped) */
  sourceSymbol: string;
  /** effective bracket state (true = rotated setting), after the `-6m'2'` book-error override */
  sourceBracketed: boolean;
  /** the source's Table-4a family key (index into REFERENCE_AXES / TABLE_4A_CLASS_LETTERS) */
  sourceClass: string;
  /** human transform label when bracketed (`Rz(45°)`, `Rz(30°)`, `z↔y permutation`, …); else null */
  transformLabel: string | null;
  /** which Table-4a column is read — `Axial-even` | `Polar-odd` */
  fourAColumn: string;
  /** true when `fourAColumn`'s parity differs from the tensor's parity (polar-even, axial-odd) */
  parityCrossover: boolean;
  /** the Birss class letter, or null = the class prints `-` (no allowed form) */
  letter: string | null;
  /** documented Birss Table-7 misprint note (reused from conventionMapping), or null */
  bookErrorNote: string | null;
}

/**
 * The Table-7 chain for a Type III group's c-tensor of the given parity and rank. Returns null for
 * groups without a Table-7 black-white row (Type I and Type II grey groups — the UI renders those
 * branches separately). Cross-formula: polar-even → B/Axial-even, axial-even → A/Axial-even,
 * polar-odd → A/Polar-odd, axial-odd → B/Polar-odd (even rank → even columns, odd → odd).
 */
export function getTable7Chain(groupName: GroupKey, parity: Parity, rank: number): Table7Chain | null {
  const row = TABLE7_BW_ROWS[groupName];
  if (!row) return null;

  const even = rank % 2 === 0;
  let source: 'A' | 'B';
  let fourAKey: 'axialEven' | 'polarOdd';
  let fourAColumn: string;
  let parityCrossover: boolean;
  if (parity === 'polar' && even) {
    source = 'B';
    fourAKey = 'axialEven';
    fourAColumn = 'Axial-even';
    parityCrossover = true;
  } else if (parity === 'axial' && even) {
    source = 'A';
    fourAKey = 'axialEven';
    fourAColumn = 'Axial-even';
    parityCrossover = false;
  } else if (parity === 'polar' && !even) {
    source = 'A';
    fourAKey = 'polarOdd';
    fourAColumn = 'Polar-odd';
    parityCrossover = false;
  } else {
    source = 'B';
    fourAKey = 'polarOdd';
    fourAColumn = 'Polar-odd';
    parityCrossover = true;
  } // axial odd

  const sourceSymbol = source === 'A' ? row.a : row.b;
  let sourceBracketed = source === 'A' ? row.aBracketed : row.bBracketed;
  let forcedLabel: string | null = null;
  let bookErrorNote: string | null = null;

  // `-6m'2'` book error: A is misprinted UNBRACKETED (`-6m2`), contradicting the row's own Table-6
  // generator; the A-sourced columns are physically the rotated Rz(30°) form (see the guard's
  // FORCED_TRANSFORM). Force the effective bracket + label + note to reflect the real physics.
  if (groupName === "-6m'2'" && source === 'A') {
    sourceBracketed = true;
    forcedLabel = 'Rz(30°)';
    bookErrorNote = BOOK_ERROR_WARNING;
  }

  const sourceClass = t7FamilyKey(sourceSymbol);
  const letter = TABLE_4A_CLASS_LETTERS[sourceClass]?.[fourAKey] ?? null;
  const transformLabel = forcedLabel ?? (sourceBracketed ? (T7_TRANSFORM_LABEL[sourceSymbol] ?? null) : null);
  const column = `c-${parity === 'polar' ? 'Polar' : 'Axial'}-${even ? 'even' : 'odd'}`;

  return {
    column,
    source,
    sourceSymbol,
    sourceBracketed,
    sourceClass,
    transformLabel,
    fourAColumn,
    parityCrossover,
    letter,
    bookErrorNote,
  };
}
