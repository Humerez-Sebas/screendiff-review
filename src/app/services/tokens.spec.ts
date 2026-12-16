import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { DEFAULT_LATENCY } from '../const/review.const';
import { CLOCK, REVIEW_LATENCY } from './tokens';

it('uses the default latency when none is provided', () => {
  expect(TestBed.inject(REVIEW_LATENCY)).toBe(DEFAULT_LATENCY);
});

it('uses the current time as the default clock', () => {
  expect(TestBed.inject(CLOCK)()).toBeInstanceOf(Date);
});
