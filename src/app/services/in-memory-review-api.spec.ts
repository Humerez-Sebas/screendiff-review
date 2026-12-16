import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { NO_LATENCY } from '../mocks/latency.mock';
import { makeRecord } from '../mocks/review.mock';
import { AiFailureSwitch } from './ai-failure-switch';
import { InMemoryReviewApi } from './in-memory-review-api';
import { REVIEW_LATENCY } from './tokens';

function setup(): { api: InMemoryReviewApi; failureSwitch: AiFailureSwitch } {
  TestBed.configureTestingModule({
    providers: [InMemoryReviewApi, { provide: REVIEW_LATENCY, useValue: NO_LATENCY }],
  });
  return { api: TestBed.inject(InMemoryReviewApi), failureSwitch: TestBed.inject(AiFailureSwitch) };
}

it('returns the checkout group', () => {
  expect(setup().api.getGroup().id).toBe('checkout');
});

it('returns the pairs of a version', async () => {
  const pairs = await setup().api.getComparison('checkout', 'v3');

  expect(pairs.filter((pair) => pair.status !== 'unchanged').map((pair) => pair.id)).toEqual([
    'price',
    'footer',
  ]);
});

it('rejects an unknown version', async () => {
  await expect(setup().api.getComparison('checkout', 'v9')).rejects.toThrow('Unknown version v9');
});

it('rejects an unknown group', async () => {
  await expect(setup().api.getComparison('other', 'v2')).rejects.toThrow('Unknown group other');
});

it('returns the AI recommendation of a version', async () => {
  const recommendation = await setup().api.getRecommendation('checkout', 'v2');

  expect(recommendation).toMatchObject({ confidence: 'high', decision: 'approve' });
});

it('fails the recommendation call when the failure switch is armed', async () => {
  const { api, failureSwitch } = setup();
  failureSwitch.arm();

  await expect(api.getRecommendation('checkout', 'v2')).rejects.toThrow('unavailable');
});

it('succeeds on retry after a simulated failure', async () => {
  const { api, failureSwitch } = setup();
  failureSwitch.arm();
  await api.getRecommendation('checkout', 'v2').catch(() => undefined);

  await expect(api.getRecommendation('checkout', 'v2')).resolves.toMatchObject({
    decision: 'approve',
  });
});

it('fails for a version without a recommendation', async () => {
  await expect(setup().api.getRecommendation('checkout', 'v9')).rejects.toThrow('unavailable');
});

it('stores submitted decisions in memory', async () => {
  const { api } = setup();
  const record = makeRecord();
  await api.submitDecision(record);

  expect(api.savedDecisions()).toEqual([record]);
});
