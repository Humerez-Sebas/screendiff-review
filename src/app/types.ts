import type { Recommendation } from './interfaces/recommendation';

export type DiffStatus = 'unchanged' | 'changed' | 'added' | 'removed';

export type BoxStatus = DiffStatus | 'neutral';

export type ReviewDecision = 'approve' | 'reject';

export type Confidence = 'high' | 'medium' | 'low';

export type CanvasVariant = 'full' | 'minimap' | 'zoomed';

export type RecommendationState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly recommendation: Recommendation }
  | { readonly status: 'error' };
