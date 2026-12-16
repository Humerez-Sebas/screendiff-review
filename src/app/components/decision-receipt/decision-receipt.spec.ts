import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { makeRecord } from '../../mocks/review.mock';
import { DecisionReceipt } from './decision-receipt';

async function setup(reason = 'Badges are required') {
  const fixture = TestBed.createComponent(DecisionReceipt);
  fixture.componentRef.setInput('record', makeRecord({ reason }));
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { element, fixture };
}

it('shows every field of the saved record', async () => {
  const { element } = await setup();
  const terms = [...element.querySelectorAll('dt')].map((term) => term.textContent);

  expect(terms).toEqual(['decision', 'aiRecommendation', 'overridden', 'reason', 'timestamp']);
});

it('shows a dash when there is no reason', async () => {
  const { element } = await setup('');

  expect(element.querySelectorAll('dd')[3]?.textContent).toBe('—');
});

it('says the feedback would help improve the model', async () => {
  const { element } = await setup();

  expect(element.textContent).toContain('improve the model');
});

it('emits restarted when Review again is pressed', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.restarted.subscribe(spy);
  element.querySelector<HTMLButtonElement>('.again')?.click();

  expect(spy).toHaveBeenCalledTimes(1);
});
