import { expect, it } from 'vitest';
import { mixedPairs } from '../mocks/layout.mock';
import { baselineBoxes, baselinePairs, comparedBoxes, comparedPairs } from './canvas-boxes';

it('lists baseline pairs in the same order as baseline boxes', () => {
  const pairs = mixedPairs();

  expect(baselinePairs(pairs).map((pair) => pair.id)).toEqual(
    baselineBoxes(pairs).map((box) => box.pairId),
  );
});

it('lists compared pairs in the same order as compared boxes', () => {
  const pairs = mixedPairs();

  expect(comparedPairs(pairs).map((pair) => pair.id)).toEqual(
    comparedBoxes(pairs).map((box) => box.pairId),
  );
});

it('leaves added elements out of the baseline', () => {
  expect(baselineBoxes(mixedPairs()).map((box) => box.pairId)).toEqual(['a', 'b', 'c']);
});

it('gives compared boxes the status of their pair', () => {
  expect(comparedBoxes(mixedPairs()).map((box) => box.status)).toEqual([
    'unchanged',
    'changed',
    'added',
  ]);
});

it('draws compared boxes with the compared geometry', () => {
  const added = comparedBoxes(mixedPairs()).find((box) => box.pairId === 'd');

  expect(added).toMatchObject({ x: 70, y: 70 });
});
