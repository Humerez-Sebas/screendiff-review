import { FULL_AREA, ZEN_MARGIN } from '../const/review.const';
import type { CanvasBox } from '../interfaces/canvas-box';
import type { Rect } from '../interfaces/rect';
import type { ZenView } from '../interfaces/zen-view';

const clamp = (value: number): number => Math.min(100, Math.max(0, value));

/** Bounding box of the given rects plus a margin, kept inside the canvas. */
export function boundingBox(rects: readonly Rect[], margin: number): Rect | null {
  if (rects.length === 0) {
    return null;
  }
  const left = clamp(Math.min(...rects.map((r) => r.x)) - margin);
  const top = clamp(Math.min(...rects.map((r) => r.y)) - margin);
  const right = clamp(Math.max(...rects.map((r) => r.x + r.width)) + margin);
  const bottom = clamp(Math.max(...rects.map((r) => r.y + r.height)) + margin);
  return { height: bottom - top, width: right - left, x: left, y: top };
}

/** Uniform zoom that fits the area inside the canvas without distortion. */
export function zoomFor(area: Rect): number {
  return Math.min(100 / area.width, 100 / area.height);
}

/** Moves a box into the zoomed coordinate space, centered in the canvas. */
export function projectBox(box: CanvasBox, area: Rect, zoom: number): CanvasBox {
  const offsetX = (100 - area.width * zoom) / 2;
  const offsetY = (100 - area.height * zoom) / 2;
  return {
    ...box,
    height: box.height * zoom,
    width: box.width * zoom,
    x: (box.x - area.x) * zoom + offsetX,
    y: (box.y - area.y) * zoom + offsetY,
  };
}

export function isDifference(box: CanvasBox): boolean {
  return box.status !== 'unchanged';
}

/** Zen mode: hide unchanged boxes and zoom into the area that holds the differences. */
export function buildZenView(items: readonly CanvasBox[], ghosts: readonly CanvasBox[]): ZenView {
  const differences = [...items.filter(isDifference), ...ghosts];
  const area = boundingBox(differences, ZEN_MARGIN) ?? FULL_AREA;
  const zoom = zoomFor(area);
  return {
    area,
    ghosts: ghosts.map((ghost) => projectBox(ghost, area, zoom)),
    hiddenCount: items.length - items.filter(isDifference).length,
    items: items.map((item) => ({ ...projectBox(item, area, zoom), hidden: !isDifference(item) })),
    zoom,
  };
}
