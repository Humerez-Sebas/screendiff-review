import { expect, it } from 'vitest';
import { mixedPairs } from '../mocks/layout.mock';
import {
  EMPTY_SELECTION,
  selectFromBaseline,
  selectFromCompared,
  selectFromGhost,
  selectFromRow,
  selectPair,
  selectedPairId,
} from './selection';

it('selects a pair from its baseline index', () => {
  expect(selectFromBaseline(mixedPairs(), 2)).toEqual({ ghostId: null, pairId: 'c' });
});

it('selects the ghost state when the baseline item was removed', () => {
  expect(selectFromBaseline(mixedPairs(), 1)).toEqual({ ghostId: 'b', pairId: null });
});

it('maps a compared index to the right pair even when a removed pair sits before it', () => {
  expect(selectFromCompared(mixedPairs(), 1)).toEqual({ ghostId: null, pairId: 'c' });
});

it('selects an added pair from the compared side', () => {
  expect(selectFromCompared(mixedPairs(), 2)).toEqual({ ghostId: null, pairId: 'd' });
});

it('selects the removed pair from its ghost', () => {
  expect(selectFromGhost(mixedPairs(), 'b')).toEqual({ ghostId: 'b', pairId: null });
});

it('ignores a ghost id that is not a removed pair', () => {
  expect(selectFromGhost(mixedPairs(), 'c')).toBe(EMPTY_SELECTION);
});

it('selects a removed pair from its table row', () => {
  expect(selectFromRow(mixedPairs(), 'b')).toEqual({ ghostId: 'b', pairId: null });
});

it('selects a changed pair from its table row', () => {
  expect(selectFromRow(mixedPairs(), 'c')).toEqual({ ghostId: null, pairId: 'c' });
});

it('clears the selection for an index out of range', () => {
  expect(selectFromCompared(mixedPairs(), 9)).toBe(EMPTY_SELECTION);
});

it('clears the selection when there is no pair', () => {
  expect(selectPair(undefined)).toBe(EMPTY_SELECTION);
});

it('reads the selected pair id from the pair state', () => {
  expect(selectedPairId({ ghostId: null, pairId: 'c' })).toBe('c');
});

it('reads the selected pair id from the ghost state', () => {
  expect(selectedPairId({ ghostId: 'b', pairId: null })).toBe('b');
});

it('reads no selected pair from an empty selection', () => {
  expect(selectedPairId(EMPTY_SELECTION)).toBeNull();
});
