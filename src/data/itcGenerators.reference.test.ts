import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import {
  formatMatrixSymbol,
  getGroup,
  getItcClassSetting,
  getItcGeneratorSymbols,
  isSameMatrix,
} from '../services/symmetryGroups';
import { tableRows } from '../services/testUtils/birssTableParsers';
import { POINT_GROUPS } from './pointGroups';

/**
 * The generators that the operations dialog lists in ITC mode, against the printed ITC Vol. A (2016),
 * Table 1.4.3.1 (docs/references/ITC-table-1.4.3.1-generators.md), in their order. The printed Seitz
 * symbols are turned into Cartesian matrices here, from the lattice direction and the sense alone, with
 * a parallel to x and c parallel to z.
 */
const content = readFileSync(
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../docs/references/ITC-table-1.4.3.1-generators.md'),
  'utf-8',
);
const TABLE = new Map(
  tableRows(content)
    .slice(1)
    .map(([symbol, generators]) => [symbol, generators.split(', ')] as const),
);

const isHexagonal = (symbol: string) => /^-?[36]/.test(symbol) && !/^23$/.test(symbol);

/** The matrix of a printed symbol, `3+_001`, `m_1-10`, `-1`, for a class. */
function matrixOf(printed: string, symbol: string): number[][] {
  if (printed === '1' || printed === '-1') {
    const x = Number(printed);
    return [
      [x, 0, 0],
      [0, x, 0],
      [0, 0, x],
    ];
  }
  // The app has the unique axis c in the monoclinic groups.
  const [kind, indices] = printed.includes('_') ? printed.split('_') : [printed, '001'];
  const [u, v, w] = [...indices.matchAll(/-?\d/g)].map((m) => Number(m[0]));
  const direction = isHexagonal(symbol) ? [u - v / 2, (v * Math.sqrt(3)) / 2, w] : [u, v, w];
  const length = Math.hypot(...direction);
  const n = direction.map((x) => x / length);
  const isMirror = kind === 'm';
  const order = isMirror ? 2 : Number(kind.match(/\d/)![0]);
  const factor = isMirror || kind.startsWith('-') ? -1 : 1;
  const [c, s] = [Math.cos((2 * Math.PI) / order), Math.sin((2 * Math.PI) / order)];
  const cross = [
    [0, -n[2], n[1]],
    [n[2], 0, -n[0]],
    [-n[1], n[0], 0],
  ];
  return cross.map((row, i) => row.map((x, j) => factor * ((i === j ? c : 0) + (1 - c) * n[i] * n[j] + s * x)));
}

describe('ITC Table 1.4.3.1 == the generators of the dialog in ITC mode', () => {
  it('the transcription has the 32 classes, five of them in two settings', () => {
    expect(TABLE.size).toBe(37);
  });

  for (const { name, type } of POINT_GROUPS) {
    it(name, () => {
      const { symbol } = getItcClassSetting(name)!;
      const listed = getItcGeneratorSymbols(name);
      if (symbol === '2mm') {
        // The one frame for which ITC print no generators: those of mm2, turned with the axes.
        expect([name, listed]).toEqual(["2'm'm", ["2_x'", 'm_z']]);
        return;
      }
      const printed = TABLE.get(symbol);
      expect(printed, symbol).toBeDefined();
      const group = getGroup(name)!;
      // The printed operation is in the group with or without time reversal, in a grey group with both.
      const expected = printed!.map((generator) => {
        const m = matrixOf(generator, symbol);
        const found = group.find((g) => isSameMatrix(g, { m }) || isSameMatrix(g, { m, isAntiUnitary: true }));
        expect(found, generator).toBeDefined();
        return formatMatrixSymbol(type === 'II' ? { m } : found!);
      });
      if (type === 'II') {
        if (name === "11'") expected.pop();
        expected.push("1'");
      }
      expect(listed).toEqual(expected);
    });
  }
});
