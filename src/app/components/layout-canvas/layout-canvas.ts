import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { STATUS_META } from '../../const/status.const';
import type { CanvasBox } from '../../interfaces/canvas-box';
import type { Rect } from '../../interfaces/rect';
import type { CanvasVariant } from '../../types';

/** Draws layout boxes. Emits the index of a clicked item, so the parent maps it to its pair. */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-layout-canvas',
  styleUrl: './layout-canvas.scss',
  templateUrl: './layout-canvas.html',
})
export class LayoutCanvas {
  readonly heading = input.required<string>();
  readonly meta = input('');
  readonly caption = input('');
  readonly variant = input<CanvasVariant>('full');
  readonly items = input.required<readonly CanvasBox[]>();
  readonly ghosts = input<readonly CanvasBox[]>([]);
  readonly selectedItemId = input<string | null>(null);
  readonly selectedGhostId = input<string | null>(null);
  readonly focusArea = input<Rect | null>(null);
  readonly loading = input(false);

  readonly itemSelected = output<number>();
  readonly ghostSelected = output<string>();
  readonly cleared = output();

  protected symbolOf(box: CanvasBox): string {
    return box.status === 'neutral' ? '' : STATUS_META[box.status].symbol;
  }

  protected describe(box: CanvasBox): string {
    if (box.ghost) {
      return `${box.label}, removed (ghost of the baseline element)`;
    }
    const status =
      box.status === 'neutral' ? 'baseline' : STATUS_META[box.status].label.toLowerCase();
    return `${box.label}, ${status}`;
  }

  protected onBackgroundClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.cleared.emit();
    }
  }
}
