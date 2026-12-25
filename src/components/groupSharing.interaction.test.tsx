/**
 * @vitest-environment jsdom
 *
 * The list "Groups sharing this form" on the Tables page: opening it shows the groups of the form
 * selected, by type. What is shared is held by `formSignature.reference.test.ts` and
 * `groupsSharingForm.pins.test.ts`; here it is the wiring. Controls are located by text, for the reason
 * given in `nyeDiagram.interaction.test.tsx`.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TablesPage } from './TablesPage';
import { POINT_GROUPS } from '../data/pointGroups';
import type { TensorConfig } from '../types';

afterEach(cleanup);

const config: TensorConfig = {
  type: 'ED',
  setType: () => {},
  timeReversal: 'i',
  setTimeReversal: () => {},
  setting: 1,
  setSetting: () => {},
  convention: 'birss',
  setConvention: () => {},
};

const toggle = () => {
  const found = [...document.querySelectorAll<HTMLButtonElement>('button[aria-expanded]')].filter((b) =>
    b.textContent?.includes('Groups sharing this form'),
  );
  expect(found).toHaveLength(1);
  return found[0];
};
/** The TeX of the symbols in the list, which follows the toggle's row. */
const listed = () =>
  [...(toggle().parentElement!.nextElementSibling?.querySelectorAll('annotation') ?? [])].map((a) => a.textContent);

describe('Groups sharing this form', () => {
  it('lists the groups of the form selected, and those of the next group', async () => {
    const page = (name: string) => (
      <TablesPage
        selectedGroup={POINT_GROUPS.find((g) => g.name === name)!}
        tensorConfig={config}
        onNavigate={() => {}}
      />
    );
    const { rerender } = render(page('3m'));
    expect(listed()).toEqual([]);
    await userEvent.click(toggle());
    expect(toggle().textContent).toContain('(3)');
    expect(listed()).toEqual(['3m', "3m1'", "3m'"]);
    rerender(page('-43m'));
    expect(listed()).toEqual(['23', '\\bar{4}3m', "231'", "\\bar{4}3m1'", "\\bar{4}'3m'"]);
  }, 30000);
});
