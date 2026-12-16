import type { DiffStatus } from '../types';
import type { LayoutElement } from './layout-element';

/**
 * A baseline element and its counterpart in the compared version.
 * A removed pair has `right === null`: the element only exists on the baseline side.
 */
export interface ElementPair {
  readonly id: string;
  readonly left: LayoutElement | null;
  readonly right: LayoutElement | null;
  readonly status: DiffStatus;
}
