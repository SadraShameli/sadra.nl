import { addDays, endOfDay, startOfDay } from 'date-fns';
import { type DateRange } from 'react-day-picker';

import { type TextContext } from '~/lib/i18n/Translator';
import {
    type Granularity,
    READINGS_SERIES_LONGEST_SPAN_MS,
    type ReadingsPeriod,
} from '~/lib/schemas/sensor';

export const DEFAULT_GRANULARITY: Granularity = 'hour';

export const DEFAULT_PERIOD: ReadingsPeriod = { count: 24, unit: 'hour' };

export const SENSOR_READING_FRACTION_DIGITS = 3;

export function earliestReadingDay(now: Date): Date {
    return startOfDay(
        addDays(now.getTime() - READINGS_SERIES_LONGEST_SPAN_MS, 2),
    );
}

export function readingsPeriodText(
    { format, t }: TextContext<'sensorHub.series'>,
    { count, unit }: ReadingsPeriod,
): string {
    return t(`periods.${unit}`, { count: format.decimal(count, 1) });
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
