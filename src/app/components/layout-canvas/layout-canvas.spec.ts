import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import type { CanvasBox } from '../../interfaces/canvas-box';
import { makeBox } from '../../mocks/layout.mock';
import { LayoutCanvas } from './layout-canvas';

const ITEMS: readonly CanvasBox[] = [
  makeBox({ label: 'Title', pairId: 'title', status: 'unchanged' }),
  makeBox({ label: 'Price', pairId: 'price', status: 'changed' }),
];
const GHOSTS: readonly CanvasBox[] = [
  makeBox({ ghost: true, label: 'Trust badges', pairId: 'trust', status: 'removed' }),
];

async function setup(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(LayoutCanvas);
  fixture.componentRef.setInput('heading', 'Compared');
  fixture.componentRef.setInput('items', ITEMS);
  fixture.componentRef.setInput('ghosts', GHOSTS);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { element, fixture };
}

it('emits the index of a clicked item', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.itemSelected.subscribe(spy);
  element.querySelector<HTMLButtonElement>('[data-pair="price"]')?.click();

  expect(spy).toHaveBeenCalledWith(1);
});

it('emits the pair id of a clicked ghost', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.ghostSelected.subscribe(spy);
  element.querySelector<HTMLButtonElement>('[data-ghost="trust"]')?.click();

  expect(spy).toHaveBeenCalledWith('trust');
});

it('clears the selection on a click on the empty canvas', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.cleared.subscribe(spy);
  element.querySelector<HTMLElement>('.canvas')?.click();

  expect(spy).toHaveBeenCalledTimes(1);
});

it('does not clear the selection on a click on an item', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.cleared.subscribe(spy);
  element.querySelector<HTMLButtonElement>('[data-pair="title"]')?.click();

  expect(spy).not.toHaveBeenCalled();
});

it('outlines the selected ghost', async () => {
  const { element } = await setup({ selectedGhostId: 'trust' });

  expect(element.querySelector('[data-ghost="trust"]')?.classList).toContain('is-selected');
});

it('outlines the selected item', async () => {
  const { element } = await setup({ selectedItemId: 'price' });

  expect(element.querySelector('[data-pair="price"]')?.getAttribute('aria-pressed')).toBe('true');
});

it('labels a ghost for screen readers', async () => {
  const { element } = await setup();

  expect(element.querySelector('[data-ghost="trust"]')?.getAttribute('aria-label')).toBe(
    'Trust badges, removed (ghost of the baseline element)',
  );
});

it('labels a baseline item as neutral', async () => {
  const items = [makeBox({ label: 'Title', pairId: 'title', status: 'neutral' })];
  const { element } = await setup({ items });

  expect(element.querySelector('[data-pair="title"]')?.textContent?.trim()).toBe('Title');
});

it('skips hidden items', async () => {
  const items = [makeBox({ hidden: true, pairId: 'title' }), ...ITEMS.slice(1)];
  const { element } = await setup({ items });

  expect(element.querySelector('[data-pair="title"]')).toBeNull();
});

it('shows notes in the zoomed view', async () => {
  const items = [makeBox({ note: 'Text changed', pairId: 'price', status: 'changed' })];
  const { element } = await setup({ items, variant: 'zoomed' });

  expect(element.querySelector('.box__note')?.textContent).toBe('Text changed');
});

it('draws the focus zone on the mini-map', async () => {
  const focusArea = { height: 40, width: 50, x: 10, y: 20 };
  const { element } = await setup({ focusArea, variant: 'minimap' });

  expect(element.querySelector<HTMLElement>('.focus-area')?.style.left).toBe('10%');
});

it('shows a loading message', async () => {
  const { element } = await setup({ loading: true });

  expect(element.textContent).toContain('Loading comparison…');
});

it('shows the caption when there is one', async () => {
  const { element } = await setup({ caption: 'The blue zone is the area shown on the right.' });

  expect(element.querySelector('.card__caption')?.textContent).toContain('blue zone');
});
