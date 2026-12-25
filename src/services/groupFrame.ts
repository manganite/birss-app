/**
 * groupFrame.ts
 *
 * What the operations dialog says about a group that depends on its frame, for the setting shown: the
 * full Hermann-Mauguin symbol, the orientation of the reference axes, and the polar and nonpolar directions.
 */

import { REFERENCE_AXES, getFamilyClass } from '../data/groupNotation';
import { getDefaultSetting, type Convention } from './conventionMapping';
import { itcSetting } from './symmetryGroups';

/** The three positions of a trigonal or hexagonal full symbol (`-3 1 2/m`); the main axis comes first,
 * in a cubic symbol the 3 comes second. */
const HEXAGONAL_POSITIONS = /^(-?[36]\S*) (\S+) (\S+)/;

/**
 * The full Hermann-Mauguin symbol of a group in the standard frame of a convention, its positions
 * separated (`1 2 1`). The package names a frame as ITC do. Birss prints short symbols only, so that for
 * Birss's frames it is the full symbol of ITC with the positions in Birss's order: with x along a, the second
 * position of a trigonal or hexagonal symbol refers to y and the third to x, where ITC have x second and y
 * third (`birss-tables/birss-itc-comparison.md`, Sec. 3.1 and 4.4).
 */
export function getFullSymbol(groupName: string, convention: Convention): string | undefined {
  const symbol = itcSetting(groupName, getDefaultSetting(groupName, convention))?.fullSymbol();
  return convention === 'birss' ? symbol?.replace(HEXAGONAL_POSITIONS, '$1 $3 $2') : symbol;
}

/**
 * The reference axes of the classes in frames that are not Birss's, in the notation of `REFERENCE_AXES`,
 * by the full symbol of the ITC setting of the class: the frames of ITC, and those of the three groups
 * that Birss refers to axes other than the standard ones of their class (`2'm'm`, `-4'm2'`, `-6'2m'`;
 * `birss-tables/table-7.md`, "Meaning of the brackets").
 */
const OTHER_REFERENCE_AXES: Record<string, string> = {
  '1 2 1': '2//y',
  '1 m 1': '-2//y',
  '1 2/m 1': '2//y',
  '2 m m': '-2//y, -2//z',
  '-4 m 2': '-4//z, -2//y',
  '3 2 1': '3//z, 2//x',
  '3 m 1': '3//z, -2//x',
  '-3 2/m 1': '3//z, 2//x',
  '-6 m 2': '3//z, -2//x',
};

/** The orientation of the reference axes of a group in a setting (`3//z, 2//y`). */
export function getReferenceAxes(groupName: string, setting = 1): string | undefined {
  const classSetting = itcSetting(groupName, setting)?.familyGroupMap().setting();
  if (!classSetting) return undefined;
  return OTHER_REFERENCE_AXES[classSetting.fullSymbol()] ?? REFERENCE_AXES[getFamilyClass(groupName)];
}

export interface PolarDirections {
  /** The polar axes (`[1-10]`), one for each axis. */
  axes: string[];
  /** The nonpolar directions, equivalent sets together (`[u2uw]`: the directions for all u and w). */
  nonpolar: string[][];
}

/**
 * The polar axes and the nonpolar directions of a group in a setting, on its crystallographic axes; null
 * for a group whose crystal class has the inversion. Time reversal leaves a direction as it is, so that
 * a magnetic group has those of its crystal class.
 */
export function getPolarDirections(groupName: string, setting = 1): PolarDirections | null {
  const itc = itcSetting(groupName, setting);
  if (!itc || itc.familyGroupMap().setting().key().isCentrosymmetric()) return null;
  return {
    axes: itc.polarAxes().map(String),
    // The package writes `[u,2u,w]`; the app writes indices side by side, as print does.
    nonpolar: itc.nonpolarDirections().map((set) => set.map((d) => d.toString().replace(/,/g, ''))),
  };
}
