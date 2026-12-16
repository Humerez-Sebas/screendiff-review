import type { ReviewDecision } from '../types';

/** What gets stored when a reviewer confirms a decision. */
export interface DecisionRecord {
  readonly groupId: string;
  readonly versionId: string;
  readonly decision: ReviewDecision;
  readonly aiRecommendation: ReviewDecision;
  readonly overridden: boolean;
  readonly reason: string;
  readonly timestamp: string;
}
