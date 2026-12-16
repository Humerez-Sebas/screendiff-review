import { expect, it } from 'vitest';
import { FULL_AREA } from '../const/review.const';
import { makeBox } from '../mocks/layout.mock';
import { boundingBox, buildZenView, isDifference, projectBox, zoomFor } from './zen';

it('computes the bounding box of rects with a margin', () => {
  const rects = [
    makeBox({ height: 10, width: 10, x: 20, y: 30 }),
    makeBox({ height: 5, width: 5, x: 50, y: 40 }),
  ];

  expect(boundingBox(rects, 2)).toEqual({ height: 19, width: 39, x: 18, y: 28 });
});

it('keeps the bounding box inside the canvas', () => {
  const rects = [makeBox({ height: 99, width: 99, x: 0, y: 1 })];

  expect(boundingBox(rects, 4)).toEqual({ height: 100, width: 100, x: 0, y: 0 });
});

it('returns no bounding box for no rects', () => {
  expect(boundingBox([], 4)).toBeNull();
});

it('zooms by the tighter axis so nothing is distorted', () => {
  expect(zoomFor({ height: 25, width: 50, x: 0, y: 0 })).toBe(2);
});

it('does not zoom the full canvas', () => {
  expect(zoomFor(FULL_AREA)).toBe(1);
});

it('projects a box into the zoomed area and centers it', () => {
  const box = makeBox({ height: 10, width: 10, x: 30, y: 40 });
  const projected = projectBox(box, { height: 50, width: 50, x: 25, y: 25 }, 2);

  expect(projected).toMatchObject({ height: 20, width: 20, x: 10, y: 30 });
});

it('treats only unchanged boxes as non-differences', () => {
  expect(isDifference(makeBox({ status: 'unchanged' }))).toBe(false);
});

it('hides unchanged items but keeps them in the list so indexes stay aligned', () => {
  const items = [
    makeBox({ pairId: 'a', status: 'unchanged' }),
    makeBox({ pairId: 'c', status: 'changed' }),
  ];
  const view = buildZenView(items, []);

  expect(view.items.map((item) => [item.pairId, item.hidden])).toEqual([
    ['a', true],
    ['c', false],
  ]);
});

it('counts the hidden unchanged items', () => {
  const items = [
    makeBox({ status: 'unchanged' }),
    makeBox({ status: 'unchanged' }),
    makeBox({ status: 'added' }),
  ];

  expect(buildZenView(items, []).hiddenCount).toBe(2);
});

it('includes ghosts in the zoom area', () => {
  const items = [makeBox({ height: 10, status: 'changed', width: 10, x: 10, y: 10 })];
  const ghosts = [makeBox({ ghost: true, height: 10, status: 'removed', width: 10, x: 60, y: 60 })];

  expect(buildZenView(items, ghosts).area).toEqual({ height: 68, width: 68, x: 6, y: 6 });
});

it('falls back to the full canvas when there are no differences', () => {
  const view = buildZenView([makeBox({ status: 'unchanged' })], []);

  expect(view.area).toEqual(FULL_AREA);
});
