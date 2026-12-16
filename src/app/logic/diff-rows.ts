import { NOT_PRESENT } from '../const/status.const';
import type { DiffRow } from '../interfaces/diff-row';
import type { ElementPair } from '../interfaces/element-pair';
import type { LayoutElement } from '../interfaces/layout-element';

const quote = (element: LayoutElement): string => `"${element.text}"`;

function movedBy(left: LayoutElement, right: LayoutElement): string {
  const delta = right.y - left.y;
  return `Moved ${Math.abs(delta)}% ${delta > 0 ? 'down' : 'up'}`;
}

function changedValues(left: LayoutElement, right: LayoutElement): [string, string] {
  if (left.text !== right.text) {
    return [quote(left), quote(right)];
  }
  if (left.y !== right.y) {
    return [`At ${left.y}% from top`, movedBy(left, right)];
  }
  return [`${left.width}% × ${left.height}%`, `${right.width}% × ${right.height}%`];
}

function values(pair: ElementPair): [string, string] {
  if (pair.left && pair.right) {
    return changedValues(pair.left, pair.right);
  }
  if (pair.left) {
    return [quote(pair.left), NOT_PRESENT];
  }
  return [NOT_PRESENT, pair.right ? quote(pair.right) : NOT_PRESENT];
}

function labelOf(pair: ElementPair): string {
  return pair.left?.label ?? pair.right?.label ?? pair.id;
}

/** One row per difference, in pair order. Unchanged pairs are left out. */
export function buildDiffRows(pairs: readonly ElementPair[]): readonly DiffRow[] {
  return pairs
    .filter((pair) => pair.status !== 'unchanged')
    .map((pair) => {
      const [baselineValue, comparedValue] = values(pair);
      return {
        baselineValue,
        comparedValue,
        label: labelOf(pair),
        pairId: pair.id,
        status: pair.status,
      };
    });
}
