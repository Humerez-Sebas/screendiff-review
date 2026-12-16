import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { ScreenVersion } from '../../interfaces/screen-group';
import { StatusLegend } from '../status-legend/status-legend';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [StatusLegend],
  selector: 'app-review-header',
  styleUrl: './review-header.scss',
  templateUrl: './review-header.html',
})
export class ReviewHeader {
  readonly heading = input.required<string>();
  readonly subtitle = input.required<string>();
  readonly versions = input.required<readonly ScreenVersion[]>();
  readonly versionId = input.required<string>();
  readonly zen = input(false);

  readonly versionChange = output<string>();
  readonly zenToggled = output();

  protected onVersion(event: Event): void {
    if (event.target instanceof HTMLSelectElement) {
      this.versionChange.emit(event.target.value);
    }
  }
}
