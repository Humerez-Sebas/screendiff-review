import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { createReviewApiMock } from '../../mocks/review.mock';
import { ReviewApi } from '../../services/review-api';
import { ReviewPage } from './review-page';

async function setup() {
  const api = createReviewApiMock();
  api.getComparison.mockRejectedValue(new Error('down'));
  TestBed.configureTestingModule({ providers: [{ provide: ReviewApi, useValue: api }] });
  const fixture = TestBed.createComponent(ReviewPage);
  await new Promise((resolve) => setTimeout(resolve));
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  return { element };
}

it('tells the reviewer when the comparison cannot be loaded', async () => {
  const { element } = await setup();

  expect(element.querySelector('.alert')?.textContent).toContain('could not be loaded');
});
