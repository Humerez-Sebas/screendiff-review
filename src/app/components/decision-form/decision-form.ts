import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MIN_REASON_LENGTH } from '../../const/review.const';
import type { ReviewDecision } from '../../types';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-decision-form',
  styleUrl: './decision-form.scss',
  templateUrl: './decision-form.html',
})
export class DecisionForm {
  readonly locked = input(false);
  readonly decision = input<ReviewDecision | null>(null);
  readonly reason = input('');
  readonly reasonRequired = input(false);
  readonly reasonInvalid = input(false);
  readonly canConfirm = input(false);
  readonly submitting = input(false);

  readonly decisionChange = output<ReviewDecision>();
  readonly reasonChange = output<string>();
  readonly confirmed = output();

  protected readonly minLength = MIN_REASON_LENGTH;

  protected onReason(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
      this.reasonChange.emit(event.target.value);
    }
  }
}
