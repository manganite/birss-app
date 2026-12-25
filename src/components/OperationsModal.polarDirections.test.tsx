import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OperationsModal } from './OperationsModal';
import { POINT_GROUPS } from '../data/pointGroups';
import type { Convention } from '../services/conventionMapping';

/**
 * The parts of the operations dialog that depend on the frame of the group: in either mode they are
 * those of the frame that the title names. That the axes and directions belong to the operations is
 * checked for all groups in `groupFrame.test.ts`. Rendered without a DOM (effects do not run).
 */

const render = (name: string, convention: Convention = 'birss') => {
  const group = POINT_GROUPS.find((g) => g.name === name)!;
  return renderToStaticMarkup(<OperationsModal group={group} convention={convention} onClose={() => {}} />);
};

/** The part of the dialog from one heading to the next. */
const part = (html: string, from: string, to: string) => {
  const start = html.indexOf(from);
  expect(start, from).toBeGreaterThan(-1);
  return html.slice(start, html.indexOf(to, start));
};
const formulas = (html: string) =>
  [...html.matchAll(/<annotation[^>]*>([^<]*)</g)].map((m) => m[1].replace(/&#x27;/g, "'"));

describe('OperationsModal -- the frame of the convention', () => {
  it('3m: operations, reference axes and directions of 31m for Birss, of 3m1 for ITC', () => {
    const operations = (convention: Convention) =>
      formulas(render('3m', convention).split('Symmetry Operations')[1]).filter((s) => s.startsWith('m'));
    expect(operations('birss')).toEqual(['m_{150^\\circ}', 'm_{30^\\circ}', 'm_{y}']);
    expect(operations('itc')).toEqual(['m_{120^\\circ}', 'm_{60^\\circ}', 'm_{x}']);
    const axes = (convention: Convention) =>
      formulas(part(render('3m', convention), 'Reference axes', 'Cell restrictions')).join();
    expect(axes('birss')).toContain('\\bar{2} \\parallel y');
    expect(axes('itc')).toContain('\\bar{2} \\parallel x');
    const nonpolar = (convention: Convention) => part(render('3m', convention), 'Nonpolar', 'Crystallographic');
    expect(nonpolar('birss')).toContain('[120]');
    expect(nonpolar('itc')).toContain('[100]');
    expect(nonpolar('itc')).not.toContain('[120]');
  });

  it("2'/m: the halving subgroup and the cell have the unique axis of the convention", () => {
    const halving = (convention: Convention) =>
      formulas(part(render("2'/m", convention), 'Parent group', 'Settings')).slice(1);
    expect(halving('birss')).toEqual(['1', 'm_{z}']);
    expect(halving('itc')).toEqual(['1', 'm_{y}']);
    expect(render("2'/m", 'birss')).toContain('α = β = 90° (c-unique setting)');
    expect(render("2'/m", 'itc')).toContain('α = γ = 90° (b-unique setting)');
  });

  it("6'/mm'm: the full symbol fits the title", () => {
    const full = (convention: Convention) =>
      formulas(part(render("6'/mm'm", convention), 'Full HM', 'Shubnikov'))
        .join(' ')
        .replace(/[{}^]/g, '');
    expect(full('birss')).not.toBe(full('itc'));
  });

  it("2'm'm: the twofold axis along x is the polar axis, in both modes", () => {
    for (const convention of ['birss', 'itc'] as const) {
      const html = render("2'm'm", convention);
      expect(part(html, 'Polar axes', 'Nonpolar')).toContain('[100]');
      expect(html).toContain('Time reversal leaves a direction as it is');
    }
  });
});

describe('OperationsModal -- polar directions in words', () => {
  it('none for a centrosymmetric class; no axis, but directions, for 1 and m', () => {
    expect(render('mmm')).toContain('No polar directions (centrosymmetric)');
    expect(render('1')).toContain('None (every direction is polar)');
    expect(render('m')).toContain('None (every other direction is polar)');
    expect(part(render('222'), 'Polar axes', 'Nonpolar')).toContain('>None<');
  });

  it('622: [uv0], with the note on the print', () => {
    expect(part(render('622'), 'Nonpolar', 'Crystallographic')).toContain('[uv0]');
    for (const { name } of POINT_GROUPS)
      expect(render(name).includes('leaves out [uv0]'), name).toBe(['622', "6221'", "6'22'", "62'2'"].includes(name));
  });
});
