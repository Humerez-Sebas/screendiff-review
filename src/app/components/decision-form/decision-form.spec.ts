import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { DecisionForm } from './decision-form';

async function setup(inputs: Record<string, unknown> = {}) {
  const fixture = TestBed.createComponent(DecisionForm);
  for (const [name, value] of Object.entries(inputs)) {
    fixture.componentRef.setInput(name, value);
  }
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  const confirm = element.querySelector<HTMLButtonElement>('button[type="submit"]');
  return { confirm, element, fixture };
}

it('uses real radio buttons for the decision', async () => {
  const { element } = await setup();

  expect(element.querySelectorAll('input[type="radio"][name="decision"]').length).toBe(2);
});

it('disables the choices while the decision is locked', async () => {
  const { element } = await setup({ locked: true });

  expect(element.querySelector('fieldset')?.disabled).toBe(true);
});

it('explains why the decision is locked', async () => {
  const { element } = await setup({ locked: true });

  expect(element.textContent).toContain('unlocks when the AI recommendation is available');
});

it('emits the chosen decision', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.decisionChange.subscribe(spy);
  element.querySelector<HTMLInputElement>('input[value="reject"]')?.click();

  expect(spy).toHaveBeenCalledWith('reject');
});

it('emits approve when approve is chosen', async () => {
  const { element, fixture } = await setup();
  const spy = vi.fn();
  fixture.componentInstance.decisionChange.subscribe(spy);
  element.querySelector<HTMLInputElement>('input[value="approve"]')?.click();

  expect(spy).toHaveBeenCalledWith('approve');
});

it('hides the reason field when no override is happening', async () => {
  const { element } = await setup();

  expect(element.querySelector('#override-reason')).toBeNull();
});

it('asks why the reviewer is overriding the AI', async () => {
  const { element } = await setup({ reasonRequired: true });

  expect(element.querySelector('label[for="override-reason"]')?.textContent).toContain(
    'Why are you overriding the AI?',
  );
});

it('shows an inline error when the reason is too short', async () => {
  const { element } = await setup({ reasonInvalid: true, reasonRequired: true });

  expect([
    element.querySelector('#override-reason')?.getAttribute('aria-invalid'),
    element.querySelector('#override-reason-error')?.textContent,
  ]).toEqual(['true', expect.stringContaining('at least 10 characters')]);
});

it('emits the typed reason', async () => {
  const { element, fixture } = await setup({ reasonRequired: true });
  const spy = vi.fn();
  fixture.componentInstance.reasonChange.subscribe(spy);
  const textarea = element.querySelector<HTMLTextAreaElement>('#override-reason');
  if (textarea) {
    textarea.value = 'Badges are required';
    textarea.dispatchEvent(new Event('input'));
  }

  expect(spy).toHaveBeenCalledWith('Badges are required');
});

it('blocks Review & Confirm until the decision is valid', async () => {
  const { confirm } = await setup({ canConfirm: false });

  expect(confirm?.disabled).toBe(true);
});

it('emits confirmed when the valid form is submitted', async () => {
  const { confirm, fixture } = await setup({ canConfirm: true, decision: 'approve' });
  const spy = vi.fn();
  fixture.componentInstance.confirmed.subscribe(spy);
  confirm?.click();

  expect(spy).toHaveBeenCalledTimes(1);
});

it('shows a saving label while submitting', async () => {
  const { confirm } = await setup({ submitting: true });

  expect(confirm?.textContent?.trim()).toBe('Saving…');
});
