import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Small demo menu to force an AI failure on the next call. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-dev-tools',
  styleUrl: './dev-tools.scss',
  templateUrl: './dev-tools.html',
})
export class DevTools {
  readonly failureArmed = input(false);

  readonly failureToggled = output<boolean>();

  protected onToggle(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.failureToggled.emit(event.target.checked);
    }
  }
}
