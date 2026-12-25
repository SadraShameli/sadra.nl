import { describe, expect, it } from 'vitest';

import { dayTime, timeAxisOf } from '~/components/ui/chart/time-axis';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

const FORMAT = localeFormat(Locale.English);

function at(day: number, hour: number): number {
    return new Date(2026, 4, day, hour).getTime();
}

function labelsOf(...times: readonly number[]): string[] | undefined {
    const axis = timeAxisOf(FORMAT, times);
    return axis?.ticks.map((tick) => axis.format(tick));
}

describe('a time axis for a chart of measurements', () => {
    it('spans exactly the first to the last measurement, in any order', () => {
        const axis = timeAxisOf(FORMAT, [
            dayTime('2026-11-04'),
            dayTime('2026-10-30'),
            dayTime('2026-11-19'),
        ]);
        expect(axis?.domain).toEqual([
            dayTime('2026-10-30'),
            dayTime('2026-11-19'),
        ]);
    });

    it('names the start, the middle and the end without the year', () => {
        expect(labelsOf(dayTime('2026-10-30'), dayTime('2026-11-19'))).toEqual([
            '30 Oct',
            '9 Nov',
            '19 Nov',
        ]);
    });

    it('writes the date of a measurement near the middle', () => {
        const axis = timeAxisOf(FORMAT, [
            at(1, 8),
            at(12, 8),
            at(16, 8),
            at(29, 8),
        ]);
        expect(axis?.ticks).toEqual([at(1, 8), at(16, 8), at(29, 8)]);
        expect(labelsOf(at(1, 8), at(3, 8), at(29, 8))).toEqual([
            '1 May',
            '15 May',
            '29 May',
        ]);
    });

    it('names the hours of one day and the day once there are two', () => {
        expect(labelsOf(at(14, 1), at(14, 19))).toEqual([
            '01:00',
            '10:00',
            '19:00',
        ]);
        expect(labelsOf(at(14, 22), at(15, 8))).toEqual([
            '14 May, 22:00',
            '03:00',
            '15 May, 08:00',
        ]);
    });

    it('keeps the middle of an hour in the middle', () => {
        const start = at(14, 18) + 59 * 60_000;
        expect(labelsOf(start, start + 60 * 60_000)).toEqual([
            '18:59',
            '19:29',
            '19:59',
        ]);
    });

    it('names the months of a long period', () => {
        expect(labelsOf(dayTime('2025-01-10'), dayTime('2026-05-10'))).toEqual([
            'Jan 2025',
            'Sep 2025',
            'May 2026',
        ]);
    });

    it('names a day once and keeps a single measurement in the middle', () => {
        expect(labelsOf(dayTime('2026-05-14'), dayTime('2026-05-15'))).toEqual([
            '14 May',
            '15 May',
        ]);
        const day = dayTime('2026-05-14');
        const axis = timeAxisOf(FORMAT, [day]);
        expect(axis?.ticks).toEqual([day]);
        expect(((axis?.domain[0] ?? 0) + (axis?.domain[1] ?? 0)) / 2).toBe(day);
    });

    it('has no axis without measurements', () => {
        expect(timeAxisOf(FORMAT, [])).toBeNull();
    });
});
