import type { Latency } from '../interfaces/latency';
import type { Rect } from '../interfaces/rect';

export const MIN_REASON_LENGTH = 10;

/** Extra room, in canvas percent, around the differences shown in zen mode. */
export const ZEN_MARGIN = 4;

export const FULL_AREA: Rect = { height: 100, width: 100, x: 0, y: 0 };

export const DEFAULT_LATENCY: Latency = {
  comparisonMs: 250,
  recommendationMs: 800,
  submitMs: 300,
};

export const FAIL_AI_PARAM = 'failAi';

export const DEFAULT_VERSION_ID = 'v2';
