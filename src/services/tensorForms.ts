/**
 * tensorForms.ts -- generalized symmetry-reduced tensor forms (Tables feature, Phase 1 engine).
 *
 * `computeTensorForm(group, setting, spec)` returns the independent-component form of an arbitrary
 * property tensor (rank 0-4, polar/axial, i/c, with an optional intrinsic index symmetry) for a
 * magnetic point group, in the SAME symbolic relation format the golden fixtures use
 * (`\chi_{xxx} = -\chi_{xyy}`, ...). The form itself is the `symcrys` package's
 * (`Setting.tensorForm`): the allowed tensors as a minimal basis in reduced row echelon form, one row
 * per free parameter, in the Cartesian frame of the app's setting (`symmetryGroups.itcSetting`).
 * This module maps the app's `TensorSpec` onto the package's and formats the relations.
 *
 * The SHG channels are the specs `{rank: 3, ..., intrinsic: 'jk'}` (ED/MD) and
 * `{rank: 4, ..., intrinsic: 'ij_kl'}` (EQ); `tensorProjection.calculateTensorBasisResults` reads
 * them from here.
 *
 * @see docs/planning/DESIGN-tables-feature.md (locked design, engine section)
 * @see docs/references/BIRSS-APP-CONVENTIONS-REFERENCE.md (projection & particularization)
 */

import {
  IntrinsicSymmetry,
  MagneticTensorSpec,
  TensorRank as PackageTensorRank,
  TensorSpec as PackageTensorSpec,
} from 'symcrys';
import { EPSILON, getAlternateSettings, itcSetting } from './symmetryGroups';
import { componentPartition, formatReducedRelations, type ConstraintPartition } from './tensorProjection';

export type TensorRank = 0 | 1 | 2 | 3 | 4;
export type TensorParity = 'polar' | 'axial';
export type TensorTimeParity = 'i' | 'c';
/** Intrinsic index-permutation symmetry. `ij` = swap the first two indices; `jk` = swap the last two
 * (the ED/MD/EQ SHG particularization); `ij_kl` = rank-4 pair symmetries only -- each pair symmetric
 * with NO exchange between the pairs (e.g. the photoelastic tensor); `voigt` = rank-4 full Voigt
 * symmetry, i.e. `ij_kl` plus the pair exchange (ij <-> kl). */
export type TensorIntrinsic = 'none' | 'ij' | 'jk' | 'ij_kl' | 'voigt';

export interface TensorSpec {
  rank: TensorRank;
  parity: TensorParity;
  timeParity: TensorTimeParity;
  intrinsic: TensorIntrinsic;
}

export interface TensorForm {
  /** The independent, symmetry-averaged basis vectors (each length 3^rank), as a MINIMAL basis --
   * `basisResults.length` is the true independent-component count. Empty when the tensor vanishes
   * identically. */
  basisResults: number[][];
  /** The classes of proportional components, which the relations and the dot diagram render. */
  partition: ConstraintPartition;
  rank: number;
  /** The symbolic relation strings: one proportionality chain per class
   * (`\chi_{xxx} = -\chi_{xyy}`, ...) followed by any residual composite relation
   * (`\chi_{xxxx} = \chi_{xxyy} + \chi_{xyxy} + \chi_{xyyx}`, Birss's printed sum-cell form). The
   * count therefore exceeds `basisResults.length` exactly when composites are present.
   * `['Identically zero.']` when `isZero`. */
  relations: string[];
  /** True iff the tensor has no surviving independent component for this group/setting/spec. */
  isZero: boolean;
}

/** The package's index symmetry of each intrinsic symmetry of the app. */
const INTRINSIC: Record<TensorIntrinsic, IntrinsicSymmetry> = {
  none: 'General',
  ij: 'SymmetricFirstPair',
  jk: 'SymmetricLastPair',
  ij_kl: 'SymmetricPairs',
  voigt: 'SymmetricPairsExchangeable',
};

/**
 * The package's specification of an app spec. An intrinsic symmetry that does not apply at the
 * rank (`voigt` at rank != 4, `ij`/`jk` at rank < 2) imposes nothing, as the app's spec has always
 * read it; the package refuses such a pair, so it is passed as `General`.
 */
function packageSpec(spec: TensorSpec): MagneticTensorSpec {
  const rank = PackageTensorRank.from(spec.rank);
  const intrinsic = INTRINSIC[spec.intrinsic];
  const applied = IntrinsicSymmetry.appliesAt(intrinsic, rank) ? intrinsic : 'General';
  return new MagneticTensorSpec(
    new PackageTensorSpec(rank, spec.parity === 'axial' ? 'Axial' : 'Polar', applied),
    spec.timeParity === 'c' ? 'Odd' : 'Even',
  );
}

/**
 * Formats a form into its relation set. The builder is shared with
 * `latexFormatting.calculateTensorComponentsView` via `tensorProjection.formatReducedRelations`, so
 * `{...,jk}` output equals `calculateTensorComponents` by construction.
 */
function formatFormRelations(partition: ConstraintPartition, rank: number): string[] {
  if (partition.reps.length === 0) return ['Identically zero.'];
  // Rank 0 has no index label, so its single surviving scalar is the sentinel `\chi`.
  if (rank === 0) return ['\\chi'];
  return formatReducedRelations(partition, rank);
}

function specKey(spec: TensorSpec): string {
  return `${spec.rank}:${spec.parity}:${spec.timeParity}:${spec.intrinsic}`;
}

const formCache = new Map<string, TensorForm | null>();

/**
 * The symmetry-reduced form of an arbitrary property tensor for a magnetic point group.
 * Returns `null` for an unknown group key; a setting the group does not have is read as setting 1.
 */
export function computeTensorForm(groupName: string, setting: number, spec: TensorSpec): TensorForm | null {
  const cacheKey = `${groupName}::setting${setting}::${specKey(spec)}`;
  const cached = formCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const itc = itcSetting(groupName, setting);
  if (!itc) {
    formCache.set(cacheKey, null);
    return null;
  }

  const packageForm = itc.tensorForm(packageSpec(spec));
  const basisResults = packageForm.basis().map((row) => [...row]);
  const partition = componentPartition(packageForm);
  const form: TensorForm = {
    basisResults,
    partition,
    rank: spec.rank,
    relations: formatFormRelations(partition, spec.rank),
    isZero: basisResults.length === 0,
  };
  formCache.set(cacheKey, form);
  return form;
}

/**
 * A canonical, hashable normal form of the relation set for `(group, setting, spec)` -- the design
 * hook for the deferred "groups sharing this form" overview (a groupBy over 122 signatures). Two
 * groups whose tensors have the identical independent-component structure (same surviving
 * components, same equality/sign relations, up to overall basis ordering and normalization) get
 * the same signature. Returns `'unsupported'` for an unknown group and `'zero'` for a vanishing
 * tensor.
 */
export function getFormSignature(groupName: string, setting: number, spec: TensorSpec): string {
  const form = computeTensorForm(groupName, setting, spec);
  if (form === null) return 'unsupported';
  if (form.isZero) return `r${spec.rank}:zero`;
  const dim = Math.pow(3, spec.rank);

  const perBasis = form.basisResults.map((basis) => {
    let leadIdx = -1;
    const entries: string[] = [];
    for (let i = 0; i < dim; i++) {
      if (Math.abs(basis[i]) > EPSILON) {
        if (leadIdx === -1) leadIdx = i;
        const ratio = basis[i] / basis[leadIdx];
        entries.push(`${i}:${ratio.toFixed(6)}`);
      }
    }
    return entries.join(',');
  });

  perBasis.sort();
  return `r${spec.rank}|${perBasis.join('|')}`;
}

/**
 * A frame-canonical form signature for the "groups sharing this form" feature: the lexicographic
 * minimum of `getFormSignature` over every setting the app already tabulates for the group
 * (`ALTERNATE_SETTINGS`; setting 1 if none). Two groups share a form iff they share this signature.
 *
 * This is the printed-table notion of "same form": Birss/ITC choose, per group, the setting whose
 * components match the tabulated block matrix (e.g. ITC prints the bracketed alternate `2'mm' [m2'm']`
 * for block F5). Taking the min over the app's own S·G·S⁻¹ settings reproduces that choice without
 * any new O(3) canonicalization -- the setting machinery already produces exactly these frames. The
 * plain (frame-specific) `getFormSignature` is a strict refinement of this; see
 * `docs/findings/ANALYSIS-table-4b-4d-semantics.md` §9.
 */
const canonicalSignatureCache = new Map<string, string>();

/** Bench/test-only: clear the memoized forms and signatures so a genuinely cold computation can be
 * measured. Not used by the app; results are unaffected. */
export function _clearTensorFormCaches(): void {
  formCache.clear();
  canonicalSignatureCache.clear();
}

export function getCanonicalFormSignature(groupName: string, spec: TensorSpec): string {
  const cacheKey = `${groupName}::${specKey(spec)}`;
  const cached = canonicalSignatureCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const alts = getAlternateSettings(groupName);
  const nSettings = alts ? alts.length + 1 : 1;
  let best: string | null = null;
  for (let s = 1; s <= nSettings; s++) {
    const sig = getFormSignature(groupName, s, spec);
    if (best === null || sig < best) best = sig;
  }
  const result = best ?? 'unsupported';
  canonicalSignatureCache.set(cacheKey, result);
  return result;
}
