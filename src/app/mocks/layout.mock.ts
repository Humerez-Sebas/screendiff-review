import type { CanvasBox } from '../interfaces/canvas-box';
import type { ElementPair } from '../interfaces/element-pair';
import type { LayoutElement } from '../interfaces/layout-element';

export function makeElement(overrides: Partial<LayoutElement> = {}): LayoutElement {
  return {
    height: 10,
    id: 'title',
    label: 'Title',
    text: 'Hello',
    width: 20,
    x: 10,
    y: 10,
    ...overrides,
  };
}

export function unchangedPair(id: string, overrides: Partial<LayoutElement> = {}): ElementPair {
  const element = makeElement({ id, label: id, ...overrides });
  return { id, left: element, right: element, status: 'unchanged' };
}

export function changedPair(id: string, right: Partial<LayoutElement>): ElementPair {
  const left = makeElement({ id, label: id });
  return { id, left, right: { ...left, ...right }, status: 'changed' };
}

export function removedPair(id: string, overrides: Partial<LayoutElement> = {}): ElementPair {
  return { id, left: makeElement({ id, label: id, ...overrides }), right: null, status: 'removed' };
}

export function addedPair(id: string, overrides: Partial<LayoutElement> = {}): ElementPair {
  return { id, left: null, right: makeElement({ id, label: id, ...overrides }), status: 'added' };
}

/** unchanged "a", removed "b", changed "c", added "d": a small mix used by many tests. */
export function mixedPairs(): readonly ElementPair[] {
  return [
    unchangedPair('a'),
    removedPair('b', { x: 50, y: 50 }),
    changedPair('c', { text: 'New text' }),
    addedPair('d', { x: 70, y: 70 }),
  ];
}

export function makeBox(overrides: Partial<CanvasBox> = {}): CanvasBox {
  return {
    ghost: false,
    height: 10,
    hidden: false,
    label: 'Box',
    note: '',
    pairId: 'box',
    status: 'changed',
    width: 10,
    x: 10,
    y: 10,
    ...overrides,
  };
}
