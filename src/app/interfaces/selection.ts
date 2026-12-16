/**
 * Selection state. `pairId` is set for pairs drawn on both canvases.
 * `ghostId` is a separate state for removed pairs, so the compared side never
 * has to point at an item that does not exist in its own list.
 */
export interface Selection {
  readonly pairId: string | null;
  readonly ghostId: string | null;
}
