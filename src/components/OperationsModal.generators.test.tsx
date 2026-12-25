import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OperationsModal } from './OperationsModal';
import { POINT_GROUPS } from '../data/pointGroups';
import type { Convention } from '../services/conventionMapping';

/**
 * The generators in the operations dialog (#161): Birss's in Birss mode, those that ITC select in ITC
 * mode, each with its source. The lists themselves are held against print in
 * `operatorSet.reference.test.ts` and checked in `symmetryGroups.test.ts`.
 */
const section = (name: string, convention: Convention) => {
  const group = POINT_GROUPS.find((p) => p.name === name)!;
  const html = renderToStaticMarkup(<OperationsModal group={group} convention={convention} onClose={() => {}} />);
  const start = html.indexOf('Generators (');
  return html.slice(start, html.indexOf('Symmetry Operations (', start));
};
const tex = (html: string) => [...html.matchAll(/<annotation[^>]*>([^<]*)</g)].map((m) => m[1]);

describe('OperationsModal -- generators by convention', () => {
  it("222: Birss's 2_y, 2_z; in ITC mode 2_z, 2_y", () => {
    expect(tex(section('222', 'birss'))).toEqual(['2_{y}', '2_{z}']);
    expect(section('222', 'birss')).toContain('Birss, Table 6');
    expect(tex(section('222', 'itc'))).toEqual(['2_{z}', '2_{y}']);
    expect(section('222', 'itc')).toContain('ITC Vol. A');
  });

  it("2': Birss's identity is explained, and ITC mode has none", () => {
    expect(section("2'", 'birss')).toContain('Generators (2)');
    expect(section("2'", 'birss')).toContain('The identity generates');
    expect(section("2'", 'itc')).toContain('Generators (1)');
  });

  it('6mm: the misprint of the book is corrected (2_z, not m_y twice), and 3_z has no sense', () => {
    expect(tex(section('6mm', 'birss'))).toEqual(['2_{z}', 'm_{y}', '3_{z}']);
    expect(section('6mm', 'birss')).toContain('leave out the sense');
    expect(section('6mm', 'itc')).not.toContain('leave out the sense');
  });

  it('1: the identity in both modes', () => {
    for (const convention of ['birss', 'itc'] as const) {
      expect(section('1', convention)).toContain('Generators (1)');
      expect(section('1', convention)).not.toContain('The identity generates');
    }
  });

  it('a grey group: time reversal with the generators of the group without it', () => {
    expect(section("2221'", 'birss')).toContain('and time reversal');
    expect(section("2221'", 'birss')).toContain('Generators (3)');
    expect(section("2221'", 'itc')).toContain('Generators (3)');
  });
});
