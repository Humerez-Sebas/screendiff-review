import type { CanvasBox } from './canvas-box';
import type { Rect } from './rect';

export interface ZenView {
  /** Area of the baseline shown on the zoomed side (the blue zone on the mini-map). */
  readonly area: Rect;
  readonly zoom: number;
  /** Compared boxes projected into the area. Unchanged boxes stay in the list, hidden. */
  readonly items: readonly CanvasBox[];
  readonly ghosts: readonly CanvasBox[];
  readonly hiddenCount: number;
}
