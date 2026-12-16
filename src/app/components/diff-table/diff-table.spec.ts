import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import type { DiffRow } from '../../interfaces/diff-row';
import { DiffTable } from './diff-table';

const ROWS: readonly DiffRow[] = [
  {
    baselineValue: '"Free shipping"',
    comparedValue: '"Free 2-day shipping"',
    label: 'Subtitle',
    pairId: 'subtitle',
    status: 'changed',
  },
  {
    baselineValue: '"3 badges"',
    comparedValue: 'Not present',
    label: 'Trust badges',
    pairId: 'trust',
    status: 'removed',
  },
];

async function setup(rows: readonly DiffRow[] = ROWS, selectedPairId: string | null = null) {
  const fixture = TestBed.createComponent(DiffTable);
  fixture.componentRef.setInput('rows', rows);
  fixture.componentRef.setInput('selectedPairId', selectedPairId);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { element, fixture };
}

it('shows each status with a symbol and a word, not only a color', async () => {
  const { element } = await setup();
  const pills = [...element.querySelectorAll('.pill')].map((pill) => pill.textContent?.trim());

  expect(pills).toEqual(['~ Changed', '− Removed']);
});

it('highlights the selected row', async () => {
  const { element } = await setup(ROWS, 'trust');

  expect(element.querySelector('tr.is-selected')?.getAttribute('data-row')).toBe('trust');
});

it('marks the selected row button as pressed', async () => {
  const { element } = await setup(ROWS, 'trust');

  expect(element.querySelector('[data-row="trust"] button')?.getAttribute('aria-pressed')).toBe(
    'true',
  );
});

it('emits the pair id when a row is clicked', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.rowSelected.subscribe(spy);
  element.querySelector<HTMLButtonElement>('[data-row="subtitle"] button')?.click();

  expect(spy).toHaveBeenCalledWith('subtitle');
});

it('shows an empty message when there are no differences', async () => {
  const { element } = await setup([]);

  expect(element.textContent).toContain('No differences in this version.');
});
