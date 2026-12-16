import { expect, it } from 'vitest';
import { NOT_PRESENT } from '../const/status.const';
import { addedPair, changedPair, mixedPairs, removedPair } from '../mocks/layout.mock';
import { buildDiffRows } from './diff-rows';

it('creates one row per difference and leaves unchanged pairs out', () => {
  expect(buildDiffRows(mixedPairs()).map((row) => row.pairId)).toEqual(['b', 'c', 'd']);
});

it('quotes both texts for a text change', () => {
  const [row] = buildDiffRows([changedPair('c', { text: 'Free 2-day shipping' })]);

  expect(row).toMatchObject({ baselineValue: '"Hello"', comparedValue: '"Free 2-day shipping"' });
});

it('describes a move down with the distance', () => {
  const [row] = buildDiffRows([changedPair('c', { y: 32 })]);

  expect(row).toMatchObject({ baselineValue: 'At 10% from top', comparedValue: 'Moved 22% down' });
});

it('describes a move up with the distance', () => {
  const [row] = buildDiffRows([changedPair('c', { y: 4 })]);

  expect(row.comparedValue).toBe('Moved 6% up');
});

it('describes a size change', () => {
  const [row] = buildDiffRows([changedPair('c', { width: 30 })]);

  expect(row).toMatchObject({ baselineValue: '20% × 10%', comparedValue: '30% × 10%' });
});

it('shows a removed element as not present on the compared side', () => {
  const [row] = buildDiffRows([removedPair('b')]);

  expect(row).toMatchObject({ baselineValue: '"Hello"', comparedValue: NOT_PRESENT });
});

it('shows an added element as not present on the baseline side', () => {
  const [row] = buildDiffRows([addedPair('d')]);

  expect(row).toMatchObject({ baselineValue: NOT_PRESENT, comparedValue: '"Hello"' });
});

it('falls back to the pair id when no element carries a label', () => {
  const [row] = buildDiffRows([{ id: 'x', left: null, right: null, status: 'removed' }]);

  expect(row).toMatchObject({ comparedValue: NOT_PRESENT, label: 'x' });
});
