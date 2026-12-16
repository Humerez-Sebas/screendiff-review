import { Injectable, inject } from '@angular/core';
import type { DecisionRecord } from '../interfaces/decision-record';
import type { ElementPair } from '../interfaces/element-pair';
import type { Recommendation } from '../interfaces/recommendation';
import type { ScreenGroup } from '../interfaces/screen-group';
import { compareVersions } from '../mock-backend/compare-versions';
import { CHECKOUT_GROUP, RECOMMENDATIONS } from '../mock-backend/fixtures';
import { AiFailureSwitch } from './ai-failure-switch';
import { ReviewApi } from './review-api';
import { REVIEW_LATENCY } from './tokens';

const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Fake backend with simulated latency. Stores decisions in memory only. */
@Injectable()
export class InMemoryReviewApi extends ReviewApi {
  private readonly latency = inject(REVIEW_LATENCY);
  private readonly failureSwitch = inject(AiFailureSwitch);
  private readonly saved: DecisionRecord[] = [];

  getGroup(): ScreenGroup {
    return CHECKOUT_GROUP;
  }

  async getComparison(groupId: string, versionId: string): Promise<readonly ElementPair[]> {
    await wait(this.latency.comparisonMs);
    const version = this.findGroup(groupId).versions.find((item) => item.id === versionId);
    if (!version) {
      throw new Error(`Unknown version ${versionId}`);
    }
    return compareVersions(CHECKOUT_GROUP.baseline.elements, version.elements);
  }

  async getRecommendation(groupId: string, versionId: string): Promise<Recommendation> {
    this.findGroup(groupId);
    const shouldFail = this.failureSwitch.consume();
    await wait(this.latency.recommendationMs);
    const recommendation = RECOMMENDATIONS[versionId];
    if (shouldFail || !recommendation) {
      throw new Error('The AI service is unavailable');
    }
    return recommendation;
  }

  async submitDecision(record: DecisionRecord): Promise<DecisionRecord> {
    await wait(this.latency.submitMs);
    this.saved.push(record);
    return record;
  }

  savedDecisions(): readonly DecisionRecord[] {
    return [...this.saved];
  }

  private findGroup(groupId: string): ScreenGroup {
    if (groupId !== CHECKOUT_GROUP.id) {
      throw new Error(`Unknown group ${groupId}`);
    }
    return CHECKOUT_GROUP;
  }
}
