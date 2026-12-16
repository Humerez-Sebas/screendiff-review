import { MIN_REASON_LENGTH } from '../const/review.const';
import type { DecisionRecord } from '../interfaces/decision-record';
import type { Recommendation } from '../interfaces/recommendation';
import type { ReviewDecision } from '../types';

export interface DecisionInput {
  readonly decision: ReviewDecision | null;
  readonly recommendation: Recommendation | null;
  readonly reason: string;
}

/** The reviewer picked something different from what the AI recommended. */
export function isOverride(input: DecisionInput): boolean {
  return (
    input.decision !== null &&
    input.recommendation !== null &&
    input.decision !== input.recommendation.decision
  );
}

/** An override always needs a written reason. */
export function requiresReason(input: DecisionInput): boolean {
  return isOverride(input);
}

export function isReasonValid(reason: string): boolean {
  return reason.trim().length >= MIN_REASON_LENGTH;
}

/** Confirm needs a recommendation, a decision and, for an override, a valid reason. */
export function canConfirm(input: DecisionInput): boolean {
  if (input.recommendation === null || input.decision === null) {
    return false;
  }
  return !requiresReason(input) || isReasonValid(input.reason);
}

export interface RecordContext {
  readonly groupId: string;
  readonly versionId: string;
  readonly decision: ReviewDecision;
  readonly recommendation: Recommendation;
  readonly reason: string;
  readonly now: Date;
}

export function buildRecord(context: RecordContext): DecisionRecord {
  const overridden = context.decision !== context.recommendation.decision;
  return {
    aiRecommendation: context.recommendation.decision,
    decision: context.decision,
    groupId: context.groupId,
    overridden,
    reason: overridden ? context.reason.trim() : '',
    timestamp: context.now.toISOString(),
    versionId: context.versionId,
  };
}
