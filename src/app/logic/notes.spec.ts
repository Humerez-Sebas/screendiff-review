import { expect, it } from 'vitest';
import { addedPair, changedPair, removedPair, unchangedPair } from '../mocks/layout.mock';
import { describePair } from './notes';

it('describes a removed pair', () => {
  expect(describePair(removedPair('b'))).toBe('Removed: was here in the baseline');
});

it('describes an added pair', () => {
  expect(describePair(addedPair('d'))).toBe('New in this version');
});

it('describes a text change', () => {
  expect(describePair(changedPair('c', { text: 'Other' }))).toBe('Text changed');
});

it('describes a move down', () => {
  expect(describePair(changedPair('c', { y: 40 }))).toBe('Moved down');
});

it('describes a move up', () => {
  expect(describePair(changedPair('c', { y: 2 }))).toBe('Moved up');
});

it('describes a move right', () => {
  expect(describePair(changedPair('c', { x: 40 }))).toBe('Moved right');
});

it('describes a move left', () => {
  expect(describePair(changedPair('c', { x: 2 }))).toBe('Moved left');
});

it('describes a resize', () => {
  expect(describePair(changedPair('c', { width: 50 }))).toBe('Resized');
});

it('has nothing to say about an unchanged pair', () => {
  expect(describePair(unchangedPair('a'))).toBe('');
});
