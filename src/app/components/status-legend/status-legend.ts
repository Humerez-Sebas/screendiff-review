import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LEGEND_ORDER, STATUS_META } from '../../const/status.const';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-status-legend',
  styleUrl: './status-legend.scss',
  templateUrl: './status-legend.html',
})
export class StatusLegend {
  protected readonly statuses = LEGEND_ORDER;
  protected readonly meta = STATUS_META;
}
