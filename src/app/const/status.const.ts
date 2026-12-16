import type { StatusMeta } from '../interfaces/status-meta';
import type { DiffStatus } from '../types';

export const STATUS_META: Readonly<Record<DiffStatus, StatusMeta>> = {
  added: { label: 'Added', symbol: '+' },
  changed: { label: 'Changed', symbol: '~' },
  removed: { label: 'Removed', symbol: '−' },
  unchanged: { label: 'Unchanged', symbol: '' },
};

export const LEGEND_ORDER: readonly DiffStatus[] = ['unchanged', 'changed', 'added', 'removed'];

export const NOT_PRESENT = 'Not present';
