import { describe, it, expect } from 'vitest';
import { POINT_GROUPS } from '../data/pointGroups';
import { enumerateUiSpecs } from '../data/uiTensorSpecs';
import { getAlternateSettings } from './symmetryGroups';
import { computeTensorForm } from './tensorForms';

/**
 * The classes of components against the basis of the same form, for every group, setting and spec that
 * the app offers. The package gives the two separately, and the tests against print (Tables 4b-4f and 7)
 * read the basis; this audit carries them over to the relation lists and dot diagrams, which read the
 * classes. Each statement of the partition must hold for every allowed tensor, that is for every row of
 * the basis.
 */
const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

describe('the partition into classes of components == the basis of the form', () => {
  it('members, sums and the number of free classes', () => {
    const faults: string[] = [];
    let forms = 0;
    for (const { name } of POINT_GROUPS) {
      const settings = (getAlternateSettings(name)?.length ?? 0) + 1;
      for (let setting = 1; setting <= settings; setting++) {
        for (const spec of enumerateUiSpecs()) {
          const { basisResults, partition } = computeTensorForm(name, setting, spec)!;
          const { reps, memberOf, composites } = partition;
          forms++;
          const label = `${name}, setting ${setting}, ${JSON.stringify(spec)}`;
          for (const row of basisResults) {
            row.forEach((x, c) => {
              const member = memberOf.get(c);
              if (!close(x, member ? member.ratio * row[member.rep] : 0)) faults.push(`${label}: component ${c}`);
            });
            for (const { lhs, terms } of composites) {
              const sum = terms.reduce((s, { rep, coeff }) => s + coeff * row[rep], 0);
              if (!close(row[lhs], sum)) faults.push(`${label}: sum of ${lhs}`);
            }
          }
          if (reps.length - composites.length !== basisResults.length) faults.push(`${label}: free classes`);
        }
      }
    }
    expect(forms).toBeGreaterThan(5000);
    expect(faults).toEqual([]);
  }, 60000);
});
