/**
 * propertyFlags.ts -- physical-property flags for the 122 magnetic point groups.
 *
 * Each flag is the `symcrys` package's answer for the magnetic point group of the app key: whether
 * the group allows the tensor of a property (`MagneticPointGroup.allowsProperty`, ITC Vol. D
 * Chapter 1.5), whether its crystal class is enantiomorphic, and its Laue class. The flags do not
 * depend on the setting.
 *
 * Every flag is independently anchored against a printed reference or a classical property-class
 * list in `propertyFlags.reference.test.ts` (anti-circular: expected sets come from ITC Tables
 * 1.5.2.4 / 1.5.7.1 / 1.5.8.1 and the multiferroics literature, never from these functions).
 */
import type { MagneticTensorProperty } from 'symcrys';
import { isCentrosymmetric, magneticGroup } from './symmetryGroups';

/** Whether the magnetic point group of an app key allows a property; false for an unknown key. */
function allows(group: string, property: MagneticTensorProperty): boolean {
  return magneticGroup(group)?.allowsProperty(property) ?? false;
}

/** Polar: admits a spontaneous polarization (time-even polar vector, rank 1). Pyro-/ferroelectric
 * coincide with this at the point-group level. */
export const isPolar = (group: string): boolean => allows(group, 'Pyroelectric');

/** Ferromagnetic (incl. ferri-/weak): admits a spontaneous magnetization (time-odd axial vector,
 * rank 1). */
export const isFerromagnetic = (group: string): boolean => allows(group, 'Ferromagnetic');

/** Magnetoelectric: admits a linear magnetoelectric tensor alpha_ij (time-odd axial rank 2). */
export const isMagnetoelectric = (group: string): boolean => allows(group, 'Magnetoelectric');

/** Piezoelectric: the time-even polar rank-3 (jk-symmetric) tensor is nonzero -- exactly the app's
 * ED i-type form. */
export const isPiezoelectric = (group: string): boolean => allows(group, 'Piezoelectric');

/** Piezomagnetic: the time-odd axial rank-3 (jk-symmetric) tensor is nonzero -- exactly the app's
 * MD c-type form. */
export const isPiezomagnetic = (group: string): boolean => allows(group, 'Piezomagnetic');

/**
 * The Laue class of a group: its crystal class closed with inversion, one of the 11
 * centrosymmetric crystal classes.
 */
export function getLaueClass(group: string): string {
  const g = magneticGroup(group);
  if (!g) throw new Error(`getLaueClass: unknown group ${group}`);
  return g.laueClass().toString();
}

/**
 * Chiral (enantiomorphic): the crystal class contains no improper operation (det = -1). Time
 * reversal does not affect spatial handedness, so primes are irrelevant -- the crystal class alone
 * decides.
 */
export const isChiral = (group: string): boolean => magneticGroup(group)?.crystalClass().isEnantiomorphic() ?? false;

const SHG_CONSEQUENCE = {
  centro: { premise: 'Centrosymmetric', consequence: 'ED SHG forbidden (bulk); EQ/MD can contribute' },
  allowed: { premise: 'Non-centrosymmetric', consequence: 'ED SHG allowed' },
  vanishes: { premise: 'Non-centrosymmetric', consequence: 'ED SHG vanishes despite non-centrosymmetry (432 family)' },
} as const;

function shgConsequence(group: string) {
  if (isCentrosymmetric(group)) return SHG_CONSEQUENCE.centro;
  // The `.vanishes` label names the 432 family explicitly, and that is exact: among the 21
  // non-centrosymmetric crystal classes, 432 is the unique one whose polar rank-3 (ED / piezo)
  // tensor vanishes identically (see the piezoelectric anchor -- piezoelectric == non-centro minus
  // 432). So `non-centrosymmetric AND ED form zero` is precisely the 432 family.
  return isPiezoelectric(group) ? SHG_CONSEQUENCE.allowed : SHG_CONSEQUENCE.vanishes;
}

/**
 * The SHG consequence of the group's symmetry, derived from the computed ED i-type tensor form
 * rather than centrosymmetry alone: a non-centrosymmetric group whose ED tensor vanishes
 * identically (the `432` family) does NOT allow ED SHG.
 */
export function getSHGConsequence(group: string): string {
  const { premise, consequence } = shgConsequence(group);
  return `${premise} → ${consequence}`;
}

/** The consequence half of `getSHGConsequence`, for display alongside a Centro/Non-Centro label
 * that already states the premise. */
export function getSHGConsequenceShort(group: string): string {
  return shgConsequence(group).consequence;
}
