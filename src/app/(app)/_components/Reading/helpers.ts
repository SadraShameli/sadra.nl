import { addDays, endOfDay, startOfDay } from 'date-fns';
import { type DateRange } from 'react-day-picker';

import {
    type Granularity,
    READINGS_SERIES_LONGEST_SPAN_MS,
} from '~/lib/schemas/sensor';

export const DEFAULT_GRANULARITY: Granularity = 'hour';

export const SENSOR_READING_FRACTION_DIGITS = 3;

export const GRANULARITIES: { label: string; value: Granularity }[] = [
    { label: 'Raw', value: 'raw' },
    { label: 'Hourly', value: 'hour' },
    { label: 'Daily', value: 'day' },
    { label: 'Weekly', value: 'week' },
    { label: 'Monthly', value: 'month' },
];

export function earliestReadingDay(now: Date): Date {
    return startOfDay(
        addDays(now.getTime() - READINGS_SERIES_LONGEST_SPAN_MS, 2),
    );
}

export function readingsWindowOf(range: DateRange | undefined): {
    date_from: Date | undefined;
    date_to: Date | undefined;
} {
    return {
        date_from: range?.from,
        date_to: range?.to && endOfDay(range.to),
    };
}
