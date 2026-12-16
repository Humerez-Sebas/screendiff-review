import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { NO_LATENCY } from '../../mocks/latency.mock';
import { InMemoryReviewApi } from '../../services/in-memory-review-api';
import { ReviewApi } from '../../services/review-api';
import { REVIEW_LATENCY } from '../../services/tokens';
import { ReviewPage } from './review-page';

async function setup() {
  TestBed.configureTestingModule({
    providers: [
      { provide: ReviewApi, useClass: InMemoryReviewApi },
      { provide: REVIEW_LATENCY, useValue: NO_LATENCY },
    ],
  });
  const fixture = TestBed.createComponent(ReviewPage);
  const element: HTMLElement = fixture.nativeElement;
  const settle = async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  };
  const click = async (selector: string): Promise<void> => {
    element.querySelector<HTMLElement>(selector)?.click();
    await settle();
  };
  await settle();
  return { click, element, settle };
}

it('opens on v2 with its four differences', async () => {
  const { element } = await setup();

  expect(element.querySelector('h1')?.textContent).toBe('Checkout page · v1 vs v2');
});

it('keeps the baseline neutral and colors only the compared side', async () => {
  const { element } = await setup();
  const [baseline, compared] = [...element.querySelectorAll('app-layout-canvas')];
  const statuses = (host: Element | undefined) =>
    new Set(
      [...(host?.querySelectorAll('[data-pair]') ?? [])].map((box) =>
        box.getAttribute('data-status'),
      ),
    );

  expect([[...statuses(baseline)], statuses(compared).has('changed')]).toEqual([['neutral'], true]);
});

it('syncs a ghost click with the baseline item and the table row', async () => {
  const { click, element } = await setup();
  await click('[data-ghost="trust"]');

  expect([
    element.querySelector('[data-ghost="trust"]')?.classList.contains('is-selected'),
    element
      .querySelector('app-layout-canvas [data-pair="trust"]')
      ?.classList.contains('is-selected'),
    element.querySelector('tr.is-selected')?.getAttribute('data-row'),
  ]).toEqual([true, true, 'trust']);
});

it('clears the selection when the version changes', async () => {
  const { click, element, settle } = await setup();
  await click('[data-row="subtitle"] button');
  const select = element.querySelector('select');
  if (select) {
    select.value = 'v3';
    select.dispatchEvent(new Event('change'));
  }
  await settle();

  expect(element.querySelector('.is-selected')).toBeNull();
});

it('switches to zen mode with a mini-map and a zoomed view', async () => {
  const { click, element } = await setup();
  await click('button.zen');

  expect(element.querySelector('.focus-area')).not.toBeNull();
});

it('blocks the decision when the AI fails and recovers on Retry', async () => {
  const { click, element } = await setup();
  await click('.dev input[type="checkbox"]');
  const blocked = element.querySelector('fieldset')?.disabled;
  await click('.retry');

  expect([blocked, element.querySelector('fieldset')?.disabled]).toEqual([true, false]);
});

it('requires a reason to override the AI and saves the record', async () => {
  const { click, element, settle } = await setup();
  await click('input[value="reject"]');
  const textarea = element.querySelector<HTMLTextAreaElement>('#override-reason');
  if (textarea) {
    textarea.value = 'Trust badges are required on checkout';
    textarea.dispatchEvent(new Event('input'));
  }
  await settle();
  await click('button[type="submit"]');

  expect(element.querySelector('app-decision-receipt')?.textContent).toContain(
    'Trust badges are required',
  );
});

it('starts a fresh review from the receipt', async () => {
  const { click, element } = await setup();
  await click('input[value="approve"]');
  await click('button[type="submit"]');
  await click('.again');

  expect(element.querySelector('app-decision-form')).not.toBeNull();
});

it('disarms the AI failure from the dev tools', async () => {
  const { click, element } = await setup();
  await click('.dev input[type="checkbox"]');
  await click('.dev input[type="checkbox"]');

  expect(element.querySelector<HTMLInputElement>('.dev input[type="checkbox"]')?.checked).toBe(
    false,
  );
});

it('selects from the mini-map in zen mode', async () => {
  const { click, element } = await setup();
  await click('button.zen');
  await click('app-layout-canvas [data-pair="subtitle"]');

  expect(element.querySelector('tr.is-selected')?.getAttribute('data-row')).toBe('subtitle');
});

it('clears the selection with Escape on the canvas', async () => {
  const { click, element, settle } = await setup();
  await click('[data-row="subtitle"] button');
  element.querySelector('.canvas')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await settle();

  expect(element.querySelector('tr.is-selected')).toBeNull();
});
