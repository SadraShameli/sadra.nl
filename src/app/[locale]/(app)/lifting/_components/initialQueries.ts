import type { MeasurementKind } from '~/lib/lifting/types';

export const INITIAL_MEASUREMENT_KIND: MeasurementKind = 'weight';
export const HISTORY_LIMIT = 200;
export const INITIAL_EXERCISES = {
    includeCustom: true,
    limit: 500,
    offset: 0,
    search: '',
} as const;
