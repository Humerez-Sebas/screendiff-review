import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { STATUS_META } from '../../const/status.const';
import type { DiffRow } from '../../interfaces/diff-row';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-diff-table',
  styleUrl: './diff-table.scss',
  templateUrl: './diff-table.html',
})
export class DiffTable {
  readonly rows = input.required<readonly DiffRow[]>();
  readonly selectedPairId = input<string | null>(null);

  readonly rowSelected = output<string>();

  protected readonly meta = STATUS_META;
}
