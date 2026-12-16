import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import type { Recommendation } from '../../interfaces/recommendation';
import type { RecommendationState } from '../../types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-recommendation-card',
  styleUrl: './recommendation-card.scss',
  templateUrl: './recommendation-card.html',
})
export class RecommendationCard {
  readonly state = input.required<RecommendationState>();

  readonly retried = output();

  protected readonly recommendation = computed<Recommendation | null>(() => {
    const state = this.state();
    return state.status === 'ready' ? state.recommendation : null;
  });
}
