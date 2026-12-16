import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { makeRecommendation } from '../../mocks/review.mock';
import type { RecommendationState } from '../../types';
import { RecommendationCard } from './recommendation-card';

async function setup(state: RecommendationState) {
  const fixture = TestBed.createComponent(RecommendationCard);
  fixture.componentRef.setInput('state', state);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { element, fixture };
}

it('shows a loading state while the AI works', async () => {
  const { element } = await setup({ status: 'loading' });

  expect(element.textContent).toContain('Loading recommendation…');
});

it('shows the recommendation once it arrives', async () => {
  const { element } = await setup({ recommendation: makeRecommendation(), status: 'ready' });

  expect(element.querySelector('[data-decision]')?.textContent?.trim()).toBe('Approve');
});

it('labels a reject recommendation', async () => {
  const recommendation = makeRecommendation({ decision: 'reject' });
  const { element } = await setup({ recommendation, status: 'ready' });

  expect(element.querySelector('[data-decision]')?.textContent?.trim()).toBe('Reject');
});

it('shows an error with Retry when the AI fails', async () => {
  const { element } = await setup({ status: 'error' });

  expect(element.querySelector('[role="alert"]')?.textContent).toContain('could not be loaded');
});

it('emits retried when Retry is pressed', async () => {
  const { element, fixture } = await setup({ status: 'error' });
  const spy = vi.fn();
  fixture.componentInstance.retried.subscribe(spy);
  element.querySelector<HTMLButtonElement>('.retry')?.click();

  expect(spy).toHaveBeenCalledTimes(1);
});
