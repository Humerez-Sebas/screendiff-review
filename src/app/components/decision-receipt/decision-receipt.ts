import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { DecisionRecord } from '../../interfaces/decision-record';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-decision-receipt',
  styleUrl: './decision-receipt.scss',
  templateUrl: './decision-receipt.html',
})
export class DecisionReceipt {
  readonly record = input.required<DecisionRecord>();

  readonly restarted = output();
}
