import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { deferred } from '../mocks/deferred.mock';
import type { ReviewApiMock } from '../mocks/review.mock';
import { createReviewApiMock, makeRecommendation } from '../mocks/review.mock';
import { ReviewApi } from '../services/review-api';
import { CLOCK } from '../services/tokens';
import { DecisionStore } from './decision-store';

const NOW = new Date('2026-12-16T12:00:00Z');

function setup(api: ReviewApiMock = createReviewApiMock()): DecisionStore {
  TestBed.configureTestingModule({
    providers: [
      DecisionStore,
      { provide: ReviewApi, useValue: api },
      { provide: CLOCK, useValue: () => NOW },
    ],
  });
  return TestBed.inject(DecisionStore);
}

it('starts locked while the recommendation loads', () => {
  expect(setup().locked()).toBe(true);
});

it('unlocks the decision once the recommendation arrives', async () => {
  const store = setup();
  await store.load('checkout', 'v2');

  expect([store.recommendationState().status, store.locked()]).toEqual(['ready', false]);
});

it('keeps the decision locked when the recommendation fails', async () => {
  const api = createReviewApiMock();
  api.getRecommendation.mockRejectedValueOnce(new Error('down'));
  const store = setup(api);
  await store.load('checkout', 'v2');

  expect([store.recommendationState().status, store.locked(), store.canConfirm()]).toEqual([
    'error',
    true,
    false,
  ]);
});

it('loads the recommendation on retry after a failure', async () => {
  const api = createReviewApiMock();
  api.getRecommendation.mockRejectedValueOnce(new Error('down'));
  const store = setup(api);
  await store.load('checkout', 'v2');
  await store.retry();

  expect(store.recommendationState().status).toBe('ready');
});

it('does nothing on retry before anything was loaded', async () => {
  const api = createReviewApiMock();
  const store = setup(api);
  await store.retry();

  expect(api.getRecommendation).not.toHaveBeenCalled();
});

it('asks for a reason when the reviewer overrides the AI', async () => {
  const store = setup();
  await store.load('checkout', 'v2');
  store.setDecision('reject');

  expect([
    store.override(),
    store.reasonRequired(),
    store.reasonInvalid(),
    store.canConfirm(),
  ]).toEqual([true, true, true, false]);
});

it('allows confirming an override once the reason is long enough', async () => {
  const store = setup();
  await store.load('checkout', 'v2');
  store.setDecision('reject');
  store.setReason('Trust badges are required');

  expect(store.canConfirm()).toBe(true);
});

it('saves the decision record on confirm', async () => {
  const store = setup();
  await store.load('checkout', 'v2');
  store.setDecision('reject');
  store.setReason('Trust badges are required');
  await store.confirm();

  expect(store.record()).toMatchObject({
    aiRecommendation: 'approve',
    decision: 'reject',
    overridden: true,
    reason: 'Trust badges are required',
    timestamp: NOW.toISOString(),
  });
});

it('does not submit when the decision cannot be confirmed', async () => {
  const api = createReviewApiMock();
  const store = setup(api);
  await store.load('checkout', 'v2');
  await store.confirm();

  expect(api.submitDecision).not.toHaveBeenCalled();
});

it('stops submitting when the save fails', async () => {
  const api = createReviewApiMock();
  api.submitDecision.mockRejectedValueOnce(new Error('down'));
  const store = setup(api);
  await store.load('checkout', 'v2');
  store.setDecision('approve');
  await store.confirm().catch(() => undefined);

  expect([store.submitting(), store.record()]).toEqual([false, null]);
});

it('resets the decision when a new version loads', async () => {
  const store = setup();
  await store.load('checkout', 'v2');
  store.setDecision('reject');
  store.setReason('Some long reason');
  await store.load('checkout', 'v3');

  expect([store.decision(), store.reason(), store.record()]).toEqual([null, '', null]);
});

it('ignores a stale recommendation after the version changed', async () => {
  const api = createReviewApiMock();
  const slow = deferred<ReturnType<typeof makeRecommendation>>();
  api.getRecommendation
    .mockReturnValueOnce(slow.promise)
    .mockResolvedValueOnce(makeRecommendation({ decision: 'reject' }));
  const store = setup(api);
  const first = store.load('checkout', 'v2');
  await store.load('checkout', 'v3');
  slow.resolve(makeRecommendation());
  await first;

  expect(store.recommendation()?.decision).toBe('reject');
});

it('ignores a stale failure after the version changed', async () => {
  const api = createReviewApiMock();
  const slow = deferred<ReturnType<typeof makeRecommendation>>();
  api.getRecommendation.mockReturnValueOnce(slow.promise);
  const store = setup(api);
  const first = store.load('checkout', 'v2');
  await store.load('checkout', 'v3');
  slow.reject(new Error('late'));
  await first;

  expect(store.recommendationState().status).toBe('ready');
});
