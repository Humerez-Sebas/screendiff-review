import { vi } from 'vitest';
import type { DecisionRecord } from '../interfaces/decision-record';
import type { ElementPair } from '../interfaces/element-pair';
import type { Recommendation } from '../interfaces/recommendation';
import { CHECKOUT_GROUP } from '../mock-backend/fixtures';
import type { ReviewApi } from '../services/review-api';
import { mixedPairs } from './layout.mock';

export function makeRecommendation(overrides: Partial<Recommendation> = {}): Recommendation {
  return { confidence: 'high', decision: 'approve', summary: 'Looks fine.', ...overrides };
}

export function makeRecord(overrides: Partial<DecisionRecord> = {}): DecisionRecord {
  return {
    aiRecommendation: 'approve',
    decision: 'reject',
    groupId: 'checkout',
    overridden: true,
    reason: 'Badges are required',
    timestamp: '2026-12-16T12:00:00.000Z',
    versionId: 'v2',
    ...overrides,
  };
}

export interface ReviewApiMock {
  readonly getGroup: ReturnType<typeof vi.fn<ReviewApi['getGroup']>>;
  readonly getComparison: ReturnType<typeof vi.fn<ReviewApi['getComparison']>>;
  readonly getRecommendation: ReturnType<typeof vi.fn<ReviewApi['getRecommendation']>>;
  readonly submitDecision: ReturnType<typeof vi.fn<ReviewApi['submitDecision']>>;
}

/** A ReviewApi test double. Only the methods a test uses need custom behavior. */
export function createReviewApiMock(pairs: readonly ElementPair[] = mixedPairs()): ReviewApiMock {
  return {
    getComparison: vi.fn<ReviewApi['getComparison']>().mockResolvedValue(pairs),
    getGroup: vi.fn<ReviewApi['getGroup']>().mockReturnValue(CHECKOUT_GROUP),
    getRecommendation: vi
      .fn<ReviewApi['getRecommendation']>()
      .mockResolvedValue(makeRecommendation()),
    submitDecision: vi
      .fn<ReviewApi['submitDecision']>()
      .mockImplementation((record) => Promise.resolve(record)),
  };
}
