import type { ElementPair } from '../interfaces/element-pair';
import type { LayoutElement } from '../interfaces/layout-element';
import type { DiffStatus } from '../types';

function sameElement(left: LayoutElement, right: LayoutElement): boolean {
  return (
    left.text === right.text &&
    left.x === right.x &&
    left.y === right.y &&
    left.width === right.width &&
    left.height === right.height
  );
}

function statusOf(left: LayoutElement, right: LayoutElement | null): DiffStatus {
  if (right === null) {
    return 'removed';
  }
  return sameElement(left, right) ? 'unchanged' : 'changed';
}

/**
 * Simulated backend comparison. Like the real constraint it reproduces,
 * a removed element is returned only on the baseline side (`right: null`).
 */
export function compareVersions(
  baseline: readonly LayoutElement[],
  version: readonly LayoutElement[],
): readonly ElementPair[] {
  const byId = new Map(version.map((element) => [element.id, element]));
  const baselineIds = new Set(baseline.map((element) => element.id));
  const fromBaseline = baseline.map((left) => {
    const right = byId.get(left.id) ?? null;
    return { id: left.id, left, right, status: statusOf(left, right) };
  });
  const added = version
    .filter((element) => !baselineIds.has(element.id))
    .map((right): ElementPair => ({ id: right.id, left: null, right, status: 'added' }));
  return [...fromBaseline, ...added];
}
