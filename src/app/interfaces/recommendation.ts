import type { Confidence, ReviewDecision } from '../types';

export interface Recommendation {
  readonly decision: ReviewDecision;
  readonly confidence: Confidence;
  readonly summary: string;
}
