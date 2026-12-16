import type { BoxStatus } from '../types';
import type { Rect } from './rect';

/** A box ready to draw on a canvas. */
export interface CanvasBox extends Rect {
  readonly pairId: string;
  readonly label: string;
  readonly note: string;
  readonly status: BoxStatus;
  readonly ghost: boolean;
  readonly hidden: boolean;
}
