import type { ElementPair } from '../interfaces/element-pair';
import type { Selection } from '../interfaces/selection';
import { baselinePairs, comparedPairs } from './canvas-boxes';

export const EMPTY_SELECTION: Selection = { ghostId: null, pairId: null };

/** Selects a whole pair. Removed pairs go to the separate ghost state. */
export function selectPair(pair: ElementPair | undefined): Selection {
  if (!pair) {
    return EMPTY_SELECTION;
  }
  return pair.status === 'removed'
    ? { ghostId: pair.id, pairId: null }
    : { ghostId: null, pairId: pair.id };
}

export function selectFromBaseline(pairs: readonly ElementPair[], index: number): Selection {
  return selectPair(baselinePairs(pairs)[index]);
}

export function selectFromCompared(pairs: readonly ElementPair[], index: number): Selection {
  return selectPair(comparedPairs(pairs)[index]);
}

export function selectFromGhost(pairs: readonly ElementPair[], ghostId: string): Selection {
  return selectPair(pairs.find((pair) => pair.id === ghostId && pair.status === 'removed'));
}

export function selectFromRow(pairs: readonly ElementPair[], pairId: string): Selection {
  return selectPair(pairs.find((pair) => pair.id === pairId));
}

/** The id of the selected pair, whichever state holds it. */
export function selectedPairId(selection: Selection): string | null {
  return selection.pairId ?? selection.ghostId;
}
