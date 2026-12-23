import type { MeasurementKind } from '~/lib/lifting/types';

export const INITIAL_MEASUREMENT_KIND: MeasurementKind = 'weight';
export const CONSISTENCY_INPUT = { trailingWeeks: 4 } as const;
export const HISTORY_LIMIT = 200;
export const INITIAL_EXERCISES = {
    includeCustom: true,
    limit: 200,
    offset: 0,
    search: '',
} as const;
