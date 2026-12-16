import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { DevTools } from './dev-tools';

async function setup(failureArmed = false) {
  const fixture = TestBed.createComponent(DevTools);
  fixture.componentRef.setInput('failureArmed', failureArmed);
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  const checkbox = element.querySelector<HTMLInputElement>('input[type="checkbox"]');
  return { checkbox, fixture };
}

it('reflects whether the failure is armed', async () => {
  const { checkbox } = await setup(true);

  expect(checkbox?.checked).toBe(true);
});

it('emits true when the failure is switched on', async () => {
  const { checkbox, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.failureToggled.subscribe(spy);
  checkbox?.click();

  expect(spy).toHaveBeenCalledWith(true);
});
