import { InjectionToken } from '@angular/core';
import { DEFAULT_LATENCY } from '../const/review.const';
import type { Latency } from '../interfaces/latency';

export const REVIEW_LATENCY = new InjectionToken<Latency>('REVIEW_LATENCY', {
  factory: () => DEFAULT_LATENCY,
});

export const CLOCK = new InjectionToken<() => Date>('CLOCK', {
  factory: () => () => new Date(),
});
