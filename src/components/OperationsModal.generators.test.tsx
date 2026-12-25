import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { OperationsModal } from './OperationsModal';
import { POINT_GROUPS } from '../data/pointGroups';
import type { Convention } from '../services/conventionMapping';
import { getItcGeneratorSymbols } from '../services/symmetryGroups';

/**
 * The generators in the operations dialog (#161): Birss's in Birss mode, those that ITC select in ITC
 * mode, each with its source. Birss's lists are held against print in `operatorSet.reference.test.ts`;
 * ITC's come from `symcrys`, which holds them against print itself, so that only their way into the
 * dialog is tested here.
 */
const section = (name: string, convention: Convention) => {
  const group = POINT_GROUPS.find((p) => p.name === name)!;
  const html = renderToStaticMarkup(<OperationsModal group={group} convention={convention} onClose={() => {}} />);
  const start = html.indexOf('Generators (');
  return html.slice(start, html.indexOf('Symmetry Operations (', start));
};
const tex = (html: string) => [...html.matchAll(/<annotation[^>]*>([^<]*)</g)].map((m) => m[1]);

/** The line below the generators, as plain text; a formula by its LaTeX source. */
const source = (name: string, convention: Convention) => {
  const html = section(name, convention);
  const line = html.slice(html.indexOf('text-[11px]'));
  const markup = line
    .slice(line.indexOf('>'), line.indexOf('</p>'))
    .replace(/<span class="katex">[\s\S]*?<annotation[^>]*>([^<]*)<[\s\S]*?<\/span><\/span><\/span>/g, '$1');
  // The text between the tags.
  return [...markup.matchAll(/>([^<]*)/g)]
    .map((m) => m[1])
    .join('')
    .replace(/&#x27;/g, "'");
};

describe('OperationsModal -- generators by convention', () => {
  it("222: Birss's 2_y, 2_z; in ITC mode 2_z, 2_y", () => {
    expect(tex(section('222', 'birss'))).toEqual(['2_{y}', '2_{z}']);
    expect(tex(section('222', 'itc')).slice(0, 2)).toEqual(['2_{z}', '2_{y}']);
  });

  it("Birss's source: Table 6, with a word where the reader needs one", () => {
    expect(source('222', 'birss')).toBe('Birss, Table 6.');
    expect(source('6mm', 'birss')).toBe('Birss, Table 6. The sense of a rotation is not given.');
    expect(source('23', 'birss')).toContain('The sense of a rotation is not given.');
    expect(source("6'/m'mm'", 'birss')).toContain('a misprint');
    for (const { name } of POINT_GROUPS) {
      expect(source(name, 'birss').includes('misprint'), name).toBe(name === "6'/m'mm'");
      expect(source(name, 'birss').includes('The identity'), name).toBe(["11'", "-1'", "2'", "m'"].includes(name));
    }
    expect(source("2221'", 'birss')).toBe('Birss, Table 6, for the group without time reversal, and time reversal.');
  });

  it("Birss's source of a group with a fourfold axis alone says that the sense is not given", () => {
    expect(source('4', 'birss')).toBe('Birss, Table 6. The sense of a rotation is not given.');
    expect(source('-4', 'birss')).toBe('Birss, Table 6. The sense of a rotation is not given.');
  });

  it("ITC's source names the class, in the frame of the operations", () => {
    const table = 'ITC Vol. A, Table 1.4.3.1, for ';
    const primes = ', each with time reversal where the group has it.';
    expect(source('222', 'itc')).toBe(`${table}222.`);
    expect(source('32', 'itc')).toBe(`${table}321.`);
    expect(source('2', 'itc')).toBe(`${table}2 with the unique axis b.`);
    expect(source("2'2'2", 'itc')).toBe(`${table}the crystal class 222${primes}`);
    expect(source("2221'", 'itc')).toBe(`${table}the crystal class 222, and time reversal.`);
    expect(source("2'm'm", 'itc')).toBe(`${table}the crystal class mm2 in the axes of 2mm${primes}`);
    for (const { name, crystalSystem } of POINT_GROUPS)
      expect(source(name, 'itc').includes('unique axis b'), name).toBe(crystalSystem === 'Monoclinic');
  });

  it("the generators of ITC mode are in ITC's frame: 3m1, unique axis b", () => {
    expect(tex(section('3m', 'itc')).slice(0, 2)).toEqual(['3_{z}^{+}', 'm_{60^\\circ}']);
    expect(tex(section('2', 'itc'))[0]).toBe('2_{y}');
  });

  it("ITC's generators in their order, with the time reversal of the group", () => {
    expect(getItcGeneratorSymbols('3m', 1)).toEqual(['3_z⁺', 'm_150°']);
    expect(getItcGeneratorSymbols('3m', 2)).toEqual(['3_z⁺', 'm_60°']);
    expect(getItcGeneratorSymbols("2'", 2)).toEqual(["2_y'"]);
    expect(getItcGeneratorSymbols('m-3m')).toEqual(['2_z', '2_y', '3_[111]⁺', '2_45°', '-1']);
    expect(getItcGeneratorSymbols("4'mm'")).toEqual(['2_z', "4_z⁺'", 'm_y']);
    expect(getItcGeneratorSymbols("2'm'm")).toEqual(["2_x'", 'm_z']);
    expect(getItcGeneratorSymbols("41'")).toEqual(['2_z', '4_z⁺', "1'"]);
  });

  it('1: the identity in both modes', () => {
    for (const convention of ['birss', 'itc'] as const) {
      expect(section('1', convention)).toContain('Generators (1)');
      expect(source('1', convention)).not.toContain('The identity');
    }
  });
});
