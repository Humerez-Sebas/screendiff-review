import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { CHECKOUT_GROUP } from '../../mock-backend/fixtures';
import { ReviewHeader } from './review-header';

async function setup(zen = false) {
  const fixture = TestBed.createComponent(ReviewHeader);
  fixture.componentRef.setInput('heading', 'Checkout page · v1 vs v2');
  fixture.componentRef.setInput('subtitle', 'Group of 3 screens');
  fixture.componentRef.setInput('versions', CHECKOUT_GROUP.versions);
  fixture.componentRef.setInput('versionId', 'v2');
  fixture.componentRef.setInput('zen', zen);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  const zenButton = element.querySelector<HTMLButtonElement>('button.zen');
  return { element, fixture, zenButton };
}

it('shows the zen toggle as not pressed by default', async () => {
  const { zenButton } = await setup();

  expect(zenButton?.getAttribute('aria-pressed')).toBe('false');
});

it('shows the zen toggle as pressed when zen mode is on', async () => {
  const { zenButton } = await setup(true);

  expect([zenButton?.getAttribute('aria-pressed'), zenButton?.textContent?.trim()]).toEqual([
    'true',
    'Zen mode: on',
  ]);
});

it('emits when the zen toggle is pressed', async () => {
  const { fixture, zenButton } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.zenToggled.subscribe(spy);
  zenButton?.click();

  expect(spy).toHaveBeenCalledTimes(1);
});

it('emits the version picked in the selector', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.versionChange.subscribe(spy);
  const select = element.querySelector('select');
  if (select) {
    select.value = 'v3';
    select.dispatchEvent(new Event('change'));
  }

  expect(spy).toHaveBeenCalledWith('v3');
});

it('shows the legend with symbols next to the words', async () => {
  const { element } = await setup();

  expect(element.querySelector('app-status-legend')?.textContent).toContain('+ Added');
});
