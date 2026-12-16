import type { DiffStatus } from '../types';

export interface DiffRow {
  readonly pairId: string;
  readonly label: string;
  readonly status: DiffStatus;
  readonly baselineValue: string;
  readonly comparedValue: string;
}
