import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { AiFailureSwitch } from './ai-failure-switch';

function setup(search = ''): AiFailureSwitch {
  TestBed.configureTestingModule({
    providers: [{ provide: DOCUMENT, useValue: { location: { search } } }],
  });
  return TestBed.inject(AiFailureSwitch);
}

it('starts disarmed without the URL flag', () => {
  expect(setup().armed()).toBe(false);
});

it('starts armed with ?failAi=1 in the URL', () => {
  expect(setup('?failAi=1').armed()).toBe(true);
});

it('fails only once after being armed', () => {
  const failureSwitch = setup();
  failureSwitch.arm();

  expect([failureSwitch.consume(), failureSwitch.consume()]).toEqual([true, false]);
});

it('can be disarmed before the next call', () => {
  const failureSwitch = setup('?failAi=1');
  failureSwitch.disarm();

  expect(failureSwitch.consume()).toBe(false);
});
