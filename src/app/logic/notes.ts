import type { ElementPair } from '../interfaces/element-pair';
import type { LayoutElement } from '../interfaces/layout-element';

const MOVE_NOTES = { down: 'Moved down', left: 'Moved left', right: 'Moved right', up: 'Moved up' };

function moveNote(left: LayoutElement, right: LayoutElement): string {
  if (right.y !== left.y) {
    return right.y > left.y ? MOVE_NOTES.down : MOVE_NOTES.up;
  }
  if (right.x !== left.x) {
    return right.x > left.x ? MOVE_NOTES.right : MOVE_NOTES.left;
  }
  return 'Resized';
}

function changeNote(left: LayoutElement, right: LayoutElement): string {
  return left.text === right.text ? moveNote(left, right) : 'Text changed';
}

/** Short, human description of what happened to a pair. */
export function describePair(pair: ElementPair): string {
  if (pair.status === 'removed') {
    return 'Removed: was here in the baseline';
  }
  if (pair.status === 'added') {
    return 'New in this version';
  }
  if (pair.status === 'changed' && pair.left && pair.right) {
    return changeNote(pair.left, pair.right);
  }
  return '';
}
