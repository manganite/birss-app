import { describe, it, expect } from 'vitest';
import {
  ITC_SETTINGS,
  formatMatrixSymbol,
  getGroup,
  getItcGeneratorSymbols,
  multiply,
  isSameMatrix,
  getAlternateSettings,
  type Matrix3x3,
} from './symmetryGroups';
import { BIRSS_GENERATORS } from '../data/birssGenerators';
import { POINT_GROUPS } from '../data/pointGroups';

/**
 * The frames of the app: every group key names its default frame and one ITC setting per alternate
 * setting, and the settings of one key are distinct frames.
 */
describe('ITC_SETTINGS - one ITC setting per frame of the app', () => {
  it('names exactly the 122 app group keys', () => {
    expect(Object.keys(ITC_SETTINGS).sort()).toEqual(POINT_GROUPS.map((pg) => pg.name).sort());
  });

  for (const pg of POINT_GROUPS) {
    it(`${pg.name}: one frame per setting, all distinct`, () => {
      const settings = 1 + (getAlternateSettings(pg.name)?.length ?? 0);
      expect(ITC_SETTINGS[pg.name]).toHaveLength(settings);
      const frames = Array.from({ length: settings }, (_, k) => getGroup(pg.name, k + 1)!);
      for (let a = 0; a < settings; a++) {
        for (let b = a + 1; b < settings; b++) {
          expect(frames[a].every((m) => frames[b].some((n) => isSameMatrix(m, n)))).toBe(false);
        }
      }
    });
  }
});

/**
 * Tier 1b: true closure. Each group, as the package gives it, is closed under multiplication: for
 * every pair of its operations the product is itself one of them, within EPSILON.
 */
describe('getGroup - true closure (Tier 1b)', () => {
  for (const pg of POINT_GROUPS) {
    it(`${pg.name} (type ${pg.type}) is closed under multiplication`, () => {
      const group = getGroup(pg.name)!;
      for (const a of group) {
        for (const b of group) {
          const prod = multiply(a, b);
          expect(group.some((m) => isSameMatrix(m, prod))).toBe(true);
        }
      }
    });
  }
});

describe('the generators that the operations dialog lists generate the group', () => {
  it("lists Birss's for exactly the 122 app group keys", () => {
    expect(Object.keys(BIRSS_GENERATORS).sort()).toEqual(POINT_GROUPS.map((pg) => pg.name).sort());
  });

  for (const pg of POINT_GROUPS) {
    it(`${pg.name}: Birss's and ITC's`, () => {
      const group = getGroup(pg.name)!;
      for (const symbols of [BIRSS_GENERATORS[pg.name], getItcGeneratorSymbols(pg.name)]) {
        const generators = symbols.map((symbol) => {
          // Birss's symbols leave out the sense of a rotation; either one generates the same group.
          const named = group.filter((m) => [symbol, symbol.replace(/(?='?$)/, '⁺')].includes(formatMatrixSymbol(m)));
          expect(named, symbol).toHaveLength(1);
          return named[0];
        });
        const generated: Matrix3x3[] = [...generators];
        for (let i = 0; i < generated.length; i++) {
          for (const g of generators) {
            const product = multiply(generated[i], g);
            if (!generated.some((m) => isSameMatrix(m, product))) generated.push(product);
          }
        }
        expect(generated).toHaveLength(group.length);
      }
    });
  }
});
