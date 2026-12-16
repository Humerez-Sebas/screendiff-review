import type { CanvasBox } from '../interfaces/canvas-box';
import type { ElementPair } from '../interfaces/element-pair';
import type { LayoutElement } from '../interfaces/layout-element';
import type { BoxStatus } from '../types';
import { describePair } from './notes';

interface BoxOptions {
  readonly status: BoxStatus;
  readonly ghost: boolean;
}

export function toBox(element: LayoutElement, pair: ElementPair, options: BoxOptions): CanvasBox {
  return {
    ghost: options.ghost,
    height: element.height,
    hidden: false,
    label: element.label,
    note: describePair(pair),
    pairId: pair.id,
    status: options.status,
    width: element.width,
    x: element.x,
    y: element.y,
  };
}

/** Pairs that have a baseline element, in the same order as `baselineBoxes`. */
export function baselinePairs(pairs: readonly ElementPair[]): readonly ElementPair[] {
  return pairs.filter((pair) => pair.left !== null);
}

/** Pairs that have a compared element, in the same order as `comparedBoxes`. */
export function comparedPairs(pairs: readonly ElementPair[]): readonly ElementPair[] {
  return pairs.filter((pair) => pair.right !== null);
}

/** The baseline is the reference: every box is neutral, removed ones included. */
export function baselineBoxes(pairs: readonly ElementPair[]): readonly CanvasBox[] {
  return pairs.flatMap((pair) =>
    pair.left ? [toBox(pair.left, pair, { ghost: false, status: 'neutral' })] : [],
  );
}

/** Status colors live only on the compared side. Index i maps to `comparedPairs(pairs)[i]`. */
export function comparedBoxes(pairs: readonly ElementPair[]): readonly CanvasBox[] {
  return pairs.flatMap((pair) =>
    pair.right ? [toBox(pair.right, pair, { ghost: false, status: pair.status })] : [],
  );
}
