import { Injectable, computed, inject, signal } from '@angular/core';
import type { DecisionRecord } from '../interfaces/decision-record';
import type { Recommendation } from '../interfaces/recommendation';
import type { DecisionInput } from '../logic/decision-rules';
import {
  buildRecord,
  canConfirm,
  isOverride,
  isReasonValid,
  requiresReason,
} from '../logic/decision-rules';
import { ReviewApi } from '../services/review-api';
import { CLOCK } from '../services/tokens';
import type { RecommendationState, ReviewDecision } from '../types';

interface Target {
  readonly groupId: string;
  readonly versionId: string;
}

/** Human-in-the-loop decision: the AI recommends, the reviewer decides. */
@Injectable()
export class DecisionStore {
  private readonly api = inject(ReviewApi);
  private readonly clock = inject(CLOCK);
  private requestId = 0;
  private target: Target | null = null;

  readonly recommendationState = signal<RecommendationState>({ status: 'loading' });
  readonly decision = signal<ReviewDecision | null>(null);
  readonly reason = signal('');
  readonly submitting = signal(false);
  readonly record = signal<DecisionRecord | null>(null);

  readonly recommendation = computed<Recommendation | null>(() => {
    const state = this.recommendationState();
    return state.status === 'ready' ? state.recommendation : null;
  });
  private readonly input = computed<DecisionInput>(() => ({
    decision: this.decision(),
    reason: this.reason(),
    recommendation: this.recommendation(),
  }));
  readonly locked = computed(() => this.recommendation() === null);
  readonly override = computed(() => isOverride(this.input()));
  readonly reasonRequired = computed(() => requiresReason(this.input()));
  readonly reasonInvalid = computed(() => this.reasonRequired() && !isReasonValid(this.reason()));
  readonly canConfirm = computed(() => canConfirm(this.input()) && !this.submitting());

  /** Starts a fresh review of a version: resets the decision and asks the AI again. */
  async load(groupId: string, versionId: string): Promise<void> {
    this.target = { groupId, versionId };
    this.reset();
    await this.fetchRecommendation();
  }

  async retry(): Promise<void> {
    await this.fetchRecommendation();
  }

  setDecision(decision: ReviewDecision): void {
    this.decision.set(decision);
  }

  setReason(reason: string): void {
    this.reason.set(reason);
  }

  async confirm(): Promise<void> {
    const recommendation = this.recommendation();
    const decision = this.decision();
    if (!this.canConfirm() || !this.target || !recommendation || !decision) {
      return;
    }
    this.submitting.set(true);
    const record = buildRecord({
      ...this.target,
      decision,
      now: this.clock(),
      reason: this.reason(),
      recommendation,
    });
    try {
      this.record.set(await this.api.submitDecision(record));
    } finally {
      this.submitting.set(false);
    }
  }

  reset(): void {
    this.decision.set(null);
    this.reason.set('');
    this.record.set(null);
  }

  private async fetchRecommendation(): Promise<void> {
    if (!this.target) {
      return;
    }
    const id = ++this.requestId;
    this.recommendationState.set({ status: 'loading' });
    try {
      const recommendation = await this.api.getRecommendation(
        this.target.groupId,
        this.target.versionId,
      );
      if (id === this.requestId) {
        this.recommendationState.set({ recommendation, status: 'ready' });
      }
    } catch {
      if (id === this.requestId) {
        this.recommendationState.set({ status: 'error' });
      }
    }
  }
}
