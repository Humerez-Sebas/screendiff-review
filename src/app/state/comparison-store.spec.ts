import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { deferred } from '../mocks/deferred.mock';
import { addedPair, mixedPairs } from '../mocks/layout.mock';
import type { ReviewApiMock } from '../mocks/review.mock';
import { createReviewApiMock } from '../mocks/review.mock';
import { ReviewApi } from '../services/review-api';
import { ComparisonStore } from './comparison-store';

function setup(api: ReviewApiMock = createReviewApiMock()): ComparisonStore {
  TestBed.configureTestingModule({
    providers: [ComparisonStore, { provide: ReviewApi, useValue: api }],
  });
  return TestBed.inject(ComparisonStore);
}

it('loads the pairs of a version', async () => {
  const store = setup();
  await store.load('v2');

  expect(store.rows().map((row) => row.pairId)).toEqual(['b', 'c', 'd']);
});

it('derives ghosts as a separate list from the compared items', async () => {
  const store = setup();
  await store.load('v2');

  expect([store.ghosts().map((box) => box.pairId), store.comparedItems().length]).toEqual([
    ['b'],
    3,
  ]);
});

it('selects the baseline item and its ghost from the ghost', async () => {
  const store = setup();
  await store.load('v2');
  store.selectGhost('b');

  expect(store.selection()).toEqual({ ghostId: 'b', pairId: null });
});

it('selects from the baseline canvas', async () => {
  const store = setup();
  await store.load('v2');
  store.selectBaseline(2);

  expect(store.selection()).toEqual({ ghostId: null, pairId: 'c' });
});

it('selects from the compared canvas', async () => {
  const store = setup();
  await store.load('v2');
  store.selectCompared(2);

  expect(store.selection()).toEqual({ ghostId: null, pairId: 'd' });
});

it('selects from a table row', async () => {
  const store = setup();
  await store.load('v2');
  store.selectRow('c');

  expect(store.selection()).toEqual({ ghostId: null, pairId: 'c' });
});

it('clears the selection on demand', async () => {
  const store = setup();
  await store.load('v2');
  store.selectRow('b');
  store.clearSelection();

  expect(store.selection()).toEqual({ ghostId: null, pairId: null });
});

it('clears the selection when the version changes', async () => {
  const store = setup();
  await store.load('v2');
  store.selectGhost('b');
  await store.load('v3');

  expect(store.selection()).toEqual({ ghostId: null, pairId: null });
});

it('ignores a stale response that arrives after a newer one', async () => {
  const api = createReviewApiMock();
  const slow = deferred<ReturnType<typeof mixedPairs>>();
  api.getComparison.mockReturnValueOnce(slow.promise).mockResolvedValueOnce([addedPair('new')]);
  const store = setup(api);
  const first = store.load('v2');
  await store.load('v3');
  slow.resolve(mixedPairs());
  await first;

  expect([store.versionId(), store.rows().map((row) => row.pairId)]).toEqual(['v3', ['new']]);
});

it('reports a failed comparison', async () => {
  const api = createReviewApiMock();
  api.getComparison.mockRejectedValueOnce(new Error('down'));
  const store = setup(api);
  await store.load('v2');

  expect([store.failed(), store.loading(), store.pairs()]).toEqual([true, false, []]);
});

it('ignores a stale failure that arrives after a newer response', async () => {
  const api = createReviewApiMock();
  const slow = deferred<ReturnType<typeof mixedPairs>>();
  api.getComparison.mockReturnValueOnce(slow.promise);
  const store = setup(api);
  const first = store.load('v2');
  await store.load('v3');
  slow.reject(new Error('late'));
  await first;

  expect(store.failed()).toBe(false);
});

it('toggles zen mode', () => {
  const store = setup();
  store.toggleZen();

  expect(store.zen()).toBe(true);
});

it('builds the zen view from compared items and ghosts', async () => {
  const store = setup();
  await store.load('v2');

  expect(store.zenView().hiddenCount).toBe(1);
});

it('labels the current version', async () => {
  const store = setup();
  await store.load('v3');

  expect(store.versionLabel()).toBe('v3');
});

it('has no label for an unknown version', async () => {
  const store = setup();
  await store.load('v9');

  expect(store.versionLabel()).toBe('');
});
