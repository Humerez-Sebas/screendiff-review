import { expect, it } from 'vitest';
import {
  addedPair,
  changedPair,
  mixedPairs,
  removedPair,
  unchangedPair,
} from '../mocks/layout.mock';
import { baselineBoxes, comparedBoxes } from './canvas-boxes';
import { buildGhosts } from './ghosts';

it('builds one ghost per removed pair', () => {
  const ghosts = buildGhosts(mixedPairs());

  expect(ghosts.map((ghost) => ghost.pairId)).toEqual(['b']);
});

it('places the ghost at the baseline position of the removed element', () => {
  const [ghost] = buildGhosts([removedPair('b', { height: 8, width: 40, x: 5, y: 56 })]);

  expect(ghost).toMatchObject({ height: 8, width: 40, x: 5, y: 56 });
});

it('marks ghosts as removed ghosts', () => {
  const [ghost] = buildGhosts([removedPair('b')]);

  expect(ghost).toMatchObject({ ghost: true, status: 'removed' });
});

it('returns no ghosts when nothing was removed', () => {
  const pairs = [unchangedPair('a'), changedPair('c', { y: 40 }), addedPair('d')];

  expect(buildGhosts(pairs)).toEqual([]);
});

it('skips a removed pair that has no baseline element', () => {
  const broken = { id: 'x', left: null, right: null, status: 'removed' as const };

  expect(buildGhosts([broken])).toEqual([]);
});

it('keeps removed elements neutral on the baseline', () => {
  const removed = baselineBoxes(mixedPairs()).find((box) => box.pairId === 'b');

  expect(removed?.status).toBe('neutral');
});

it('never colors any baseline box', () => {
  const statuses = new Set(baselineBoxes(mixedPairs()).map((box) => box.status));

  expect([...statuses]).toEqual(['neutral']);
});

it('keeps ghosts out of the compared item list', () => {
  const compared = comparedBoxes(mixedPairs());

  expect(compared.map((box) => box.pairId)).toEqual(['a', 'c', 'd']);
});
