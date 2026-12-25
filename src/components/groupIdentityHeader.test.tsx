import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { GroupIdentityHeader } from './MathComponents';
import { POINT_GROUPS } from '../data/pointGroups';

/** The header of a group in the Calculator, the Simulator and the Tables shows the setting selected. */
const halving = (name: string, setting: number) => {
  const group = POINT_GROUPS.find((g) => g.name === name)!;
  const html = renderToStaticMarkup(
    <GroupIdentityHeader group={group} setting={setting} convention="birss" onSettingChange={() => {}} />,
  );
  const start = html.indexOf('H = {');
  return [...html.slice(start, html.indexOf('}</span>', start)).matchAll(/<annotation[^>]*>([^<]*)</g)].map(
    (m) => m[1],
  );
};

describe('GroupIdentityHeader -- the halving subgroup', () => {
  it.each([
    ["2'/m", 1, 'm_{z}'],
    ["2'/m", 2, 'm_{y}'],
    ["m'm'2", 1, '2_{z}'],
    ["m'm'2", 2, '2_{x}'],
    ["m'm'2", 3, '2_{y}'],
  ])('%s in setting %i: %s', (name, setting, expected) => {
    expect(halving(name, setting)).toEqual(['1', expected]);
  });
});
