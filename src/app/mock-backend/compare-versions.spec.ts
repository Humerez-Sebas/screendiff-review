import { expect, it } from 'vitest';
import { makeElement } from '../mocks/layout.mock';
import { compareVersions } from './compare-versions';
import { CHECKOUT_GROUP } from './fixtures';

it('returns a removed element only on the baseline side', () => {
  const left = makeElement({ id: 'trust' });
  const [pair] = compareVersions([left], []);

  expect(pair).toEqual({ id: 'trust', left, right: null, status: 'removed' });
});

it('marks identical elements as unchanged', () => {
  const element = makeElement();

  expect(compareVersions([element], [element])[0].status).toBe('unchanged');
});

it('marks a text change as changed', () => {
  const pairs = compareVersions([makeElement()], [makeElement({ text: 'Other' })]);

  expect(pairs[0].status).toBe('changed');
});

it('appends added elements after the baseline ones', () => {
  const pairs = compareVersions([makeElement()], [makeElement(), makeElement({ id: 'promo' })]);

  expect(pairs.map((pair) => [pair.id, pair.status])).toEqual([
    ['title', 'unchanged'],
    ['promo', 'added'],
  ]);
});

it('finds four differences between the fixture baseline and v2', () => {
  const pairs = compareVersions(
    CHECKOUT_GROUP.baseline.elements,
    CHECKOUT_GROUP.versions[0].elements,
  );

  expect(pairs.filter((pair) => pair.status !== 'unchanged').map((pair) => pair.id)).toEqual([
    'subtitle',
    'buy',
    'trust',
    'promo',
  ]);
});
