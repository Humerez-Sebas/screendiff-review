import { expect, it } from 'vitest';
import { makeRecommendation } from '../mocks/review.mock';
import type { DecisionInput } from './decision-rules';
import {
  buildRecord,
  canConfirm,
  isOverride,
  isReasonValid,
  requiresReason,
} from './decision-rules';

function input(overrides: Partial<DecisionInput> = {}): DecisionInput {
  return { decision: 'approve', reason: '', recommendation: makeRecommendation(), ...overrides };
}

it('is not an override when the reviewer agrees with the AI', () => {
  expect(isOverride(input())).toBe(false);
});

it('is an override when the reviewer disagrees with the AI', () => {
  expect(isOverride(input({ decision: 'reject' }))).toBe(true);
});

it('is not an override before a decision is made', () => {
  expect(isOverride(input({ decision: null }))).toBe(false);
});

it('is not an override without a recommendation', () => {
  expect(isOverride(input({ decision: 'reject', recommendation: null }))).toBe(false);
});

it('requires a reason for an override', () => {
  expect(requiresReason(input({ decision: 'reject' }))).toBe(true);
});

it('does not require a reason when agreeing', () => {
  expect(requiresReason(input())).toBe(false);
});

it('rejects a reason shorter than ten characters', () => {
  expect(isReasonValid('too short')).toBe(false);
});

it('ignores surrounding spaces when validating the reason', () => {
  expect(isReasonValid('   short     ')).toBe(false);
});

it('accepts a reason of ten characters', () => {
  expect(isReasonValid('ten chars!')).toBe(true);
});

it('can confirm when agreeing with the AI', () => {
  expect(canConfirm(input())).toBe(true);
});

it('cannot confirm without a decision', () => {
  expect(canConfirm(input({ decision: null }))).toBe(false);
});

it('cannot confirm without a recommendation', () => {
  expect(canConfirm(input({ recommendation: null }))).toBe(false);
});

it('cannot confirm an override without a valid reason', () => {
  expect(canConfirm(input({ decision: 'reject', reason: 'no' }))).toBe(false);
});

it('can confirm an override with a valid reason', () => {
  expect(canConfirm(input({ decision: 'reject', reason: 'Badges are required' }))).toBe(true);
});

it('records an override with its trimmed reason', () => {
  const record = buildRecord({
    decision: 'reject',
    groupId: 'checkout',
    now: new Date('2026-12-16T12:00:00Z'),
    reason: '  Badges are required ',
    recommendation: makeRecommendation(),
    versionId: 'v2',
  });

  expect(record).toEqual({
    aiRecommendation: 'approve',
    decision: 'reject',
    groupId: 'checkout',
    overridden: true,
    reason: 'Badges are required',
    timestamp: '2026-12-16T12:00:00.000Z',
    versionId: 'v2',
  });
});

it('drops the reason when the decision matches the AI', () => {
  const record = buildRecord({
    decision: 'approve',
    groupId: 'checkout',
    now: new Date('2026-12-16T12:00:00Z'),
    reason: 'left over text',
    recommendation: makeRecommendation(),
    versionId: 'v2',
  });

  expect(record).toMatchObject({ overridden: false, reason: '' });
});
