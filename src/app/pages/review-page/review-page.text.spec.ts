import { expect, it } from 'vitest';
import { comparedMeta, differenceSummary, hiddenMeta } from './review-page.text';

it('summarizes the group and the difference count', () => {
  expect(differenceSummary(2, 4)).toBe(
    'Group of 3 screens: 1 baseline + 2 versions · 4 differences in this version',
  );
});

it('uses singular words for one item', () => {
  expect(differenceSummary(1, 1)).toBe(
    'Group of 2 screens: 1 baseline + 1 version · 1 difference in this version',
  );
});

it('describes the compared canvas', () => {
  expect(comparedMeta('v2', 4)).toBe('v2 · 4 differences');
});

it('says how many unchanged elements zen mode hides', () => {
  expect(hiddenMeta(5)).toBe('5 unchanged hidden');
});
