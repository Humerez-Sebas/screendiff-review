import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DecisionForm } from '../../components/decision-form/decision-form';
import { DecisionReceipt } from '../../components/decision-receipt/decision-receipt';
import { DevTools } from '../../components/dev-tools/dev-tools';
import { DiffTable } from '../../components/diff-table/diff-table';
import { LayoutCanvas } from '../../components/layout-canvas/layout-canvas';
import { RecommendationCard } from '../../components/recommendation-card/recommendation-card';
import { ReviewHeader } from '../../components/review-header/review-header';
import { selectedPairId } from '../../logic/selection';
import { AiFailureSwitch } from '../../services/ai-failure-switch';
import { ComparisonStore } from '../../state/comparison-store';
import { DecisionStore } from '../../state/decision-store';
import { comparedMeta, differenceSummary, hiddenMeta } from './review-page.text';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    DecisionForm,
    DecisionReceipt,
    DevTools,
    DiffTable,
    LayoutCanvas,
    RecommendationCard,
    ReviewHeader,
  ],
  providers: [ComparisonStore, DecisionStore],
  selector: 'app-review-page',
  styleUrl: './review-page.scss',
  templateUrl: './review-page.html',
})
export class ReviewPage {
  protected readonly comparison = inject(ComparisonStore);
  protected readonly decision = inject(DecisionStore);
  protected readonly failureSwitch = inject(AiFailureSwitch);

  protected readonly heading = computed(
    () => `${this.comparison.group.name} · v1 vs ${this.comparison.versionLabel()}`,
  );
  protected readonly subtitle = computed(() =>
    differenceSummary(this.comparison.group.versions.length, this.comparison.rows().length),
  );
  protected readonly comparedMeta = computed(() =>
    comparedMeta(this.comparison.versionLabel(), this.comparison.rows().length),
  );
  protected readonly zenMeta = computed(() => hiddenMeta(this.comparison.zenView().hiddenCount));
  protected readonly highlightedPairId = computed(() =>
    selectedPairId(this.comparison.selection()),
  );

  constructor() {
    void this.changeVersion(this.comparison.versionId());
  }

  protected async changeVersion(versionId: string): Promise<void> {
    await Promise.all([
      this.comparison.load(versionId),
      this.decision.load(this.comparison.group.id, versionId),
    ]);
  }

  protected toggleFailure(armed: boolean): void {
    if (armed) {
      this.failureSwitch.arm();
      void this.decision.load(this.comparison.group.id, this.comparison.versionId());
    } else {
      this.failureSwitch.disarm();
    }
  }
}
