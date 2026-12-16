import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { FAIL_AI_PARAM } from '../const/review.const';

/**
 * Demo switch: when armed, the next recommendation call fails once.
 * Armed from `?failAi=1` in the URL or from the dev tools toggle.
 */
@Injectable({ providedIn: 'root' })
export class AiFailureSwitch {
  private readonly location = inject(DOCUMENT).location;
  private readonly armedState = signal(
    new URLSearchParams(this.location.search).get(FAIL_AI_PARAM) === '1',
  );

  readonly armed = this.armedState.asReadonly();

  arm(): void {
    this.armedState.set(true);
  }

  disarm(): void {
    this.armedState.set(false);
  }

  /** Returns true when this call must fail, and disarms the switch. */
  consume(): boolean {
    const shouldFail = this.armedState();
    this.armedState.set(false);
    return shouldFail;
  }
}
