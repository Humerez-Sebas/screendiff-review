import type { CanvasBox } from '../interfaces/canvas-box';
import type { ElementPair } from '../interfaces/element-pair';
import { toBox } from './canvas-boxes';

/**
 * Builds the ghosts of removed elements from data the client already has.
 * A removed pair only carries its baseline element, so the ghost reuses the
 * baseline geometry. Ghosts are a separate list on purpose: appending them to
 * the compared items would shift the index mapping of the compared side.
 */
export function buildGhosts(pairs: readonly ElementPair[]): readonly CanvasBox[] {
  return pairs.flatMap((pair) =>
    pair.status === 'removed' && pair.left
      ? [toBox(pair.left, pair, { ghost: true, status: 'removed' })]
      : [],
  );
}
