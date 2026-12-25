import { describe, expect, it, vi } from 'vitest';

import { readingsPeriodText } from '~/app/[locale]/(app)/_components/Reading/helpers';
import { Locale } from '~/lib/i18n/Locale';
import { textIn } from '~/lib/i18n/textIn';
import { type Granularity, type ReadingsPeriod } from '~/lib/schemas/sensor';
import { readingRouter } from '~/server/api/routers/iot/reading';
import { createCallerFactory, createTRPCRouter } from '~/server/api/trpc';

import { createFakeDatabase, type FakeRow } from '../fakeDatabase';

vi.mock('~/environment', () => ({ environment: { NODE_ENV: 'test' } }));
vi.mock('~/server/db', () => ({ db: {} }));
vi.mock('~/lib/auth/server', () => ({
    auth: { api: { getSession: vi.fn() } },
}));
vi.mock('~/lib/email', () => ({}));
vi.mock('~/lib/notify', () => ({ scheduleFanOut: vi.fn() }));
vi.mock('~/lib/observability/logger', () => ({ logger: { warn: vi.fn() } }));

const HOUR_MS = 60 * 60 * 1000;
const TO = new Date('2026-09-25T00:00:00Z');
const NEWEST = { created_at: TO, value: 77.123 };
const FROM = new Date(TO.getTime() - 48 * HOUR_MS);

function isNewestQuery(text: string): boolean {
    return text.includes('cross join lateral');
}

function pointsOf(sensorId: number, count: number): FakeRow[] {
    return Array.from({ length: count }, (_, index) => ({
        avg: index,
        bucket: new Date(FROM.getTime() + index * 1000).toISOString(),
        sensor_id: sensorId,
    }));
}

async function seriesOf(
    counts: Record<number, number>,
    granularity: Granularity,
) {
    const sensorIds = Object.keys(counts).map(Number);
    const { database, queries } = createFakeDatabase(({ text }) => {
        if (/^select distinct "sensor_id"/i.test(text)) {
            return sensorIds.map((sensor_id) => ({ sensor_id }));
        }
        if (text.includes('row_number()')) {
            return sensorIds.flatMap((id) => pointsOf(id, counts[id] ?? 0));
        }
        if (isNewestQuery(text)) {
            return sensorIds.map((id) => ({ ...NEWEST, id }));
        }
        return text.includes('"sadranl_sensor"')
            ? sensorIds.map((id) => ({
                  created_at: FROM,
                  id,
                  name: `Sensor ${id}`,
                  unit: 'c',
              }))
            : [];
    });
    const caller = createCallerFactory(
        createTRPCRouter({ reading: readingRouter }),
    )({ db: database, headers: new Headers(), session: null });
    const result = await caller.reading.getReadingsInput({
        date_from: FROM,
        date_to: TO,
        granularity,
        location_id: 3,
    });
    const ranked = queries.find((query) => query.text.includes('row_number()'));
    const newest = queries.find((query) => isNewestQuery(query.text));
    return { newest, ranked, series: result.data ?? [] };
}

describe('reading.getReadingsInput shares its points between sensors', () => {
    it.each(['raw', 'hour'] as const)(
        'ranks the %s points per sensor, so a busy sensor cannot push out another',
        async (granularity) => {
            const { ranked } = await seriesOf({ 1: 10, 2: 10 }, granularity);
            expect(ranked?.text).toMatch(
                /partition by (?:"\w+"\.)?"sensor_id"/,
            );
            expect(ranked?.params).toContain(5001);
        },
    );

    it('never gives a sensor fewer points than the longest hourly range needs', async () => {
        const sensors = Object.fromEntries(
            Array.from({ length: 8 }, (_, index) => [index + 1, 1]),
        );
        const { ranked } = await seriesOf(sensors, 'hour');
        expect(ranked?.params).toContain(2501);
    });

    it('takes the high and the low from the points in the chart', async () => {
        const { series } = await seriesOf({ 1: 10 }, 'hour');
        const values = series[0]?.readings.map(({ value }) => value) ?? [];
        expect(series[0]?.lowest).toBe(Math.min(...values));
        expect(series[0]?.highest).toBe(Math.max(...values));
    });

    it.each(['raw', 'hour', 'day', 'week', 'month'] as const)(
        'shows the newest reading itself with %s points',
        async (granularity) => {
            const { newest, series } = await seriesOf({ 1: 10 }, granularity);
            expect(series[0]?.latestReading).toEqual({
                at: TO.getTime(),
                value: 77.12,
            });
            expect(newest?.text).toContain('order by');
            expect(newest?.text).not.toContain('"created_at" >=');
        },
    );

    it('says which sensor lost its oldest readings and keeps the newest', async () => {
        const { series } = await seriesOf({ 1: 5001, 2: 5000 }, 'raw');
        const [cut, complete] = series;
        expect(cut).toMatchObject({ is_truncated: true, lowest: 1 });
        expect(cut?.readings).toHaveLength(5000);
        expect(complete).toMatchObject({ is_truncated: false, lowest: 0 });
        expect(complete?.readings).toHaveLength(5000);
    });
});

const DAY_MS = 24 * HOUR_MS;

async function labelOf(
    granularity: Granularity,
    range: { date_from?: Date; date_to?: Date },
) {
    const { database } = createFakeDatabase(({ text }) => {
        if (/^select distinct "sensor_id"/i.test(text)) {
            return [{ sensor_id: 1 }];
        }
        if (text.includes('row_number()')) return pointsOf(1, 1);
        if (isNewestQuery(text)) return [{ ...NEWEST, id: 1 }];
        return text.includes('from "sadranl_sensor"')
            ? [{ created_at: FROM, id: 1, name: 'Humidity', unit: '%' }]
            : [];
    });
    const caller = createCallerFactory(
        createTRPCRouter({ reading: readingRouter }),
    )({ db: database, headers: new Headers(), session: null });
    const result = await caller.reading.getReadingsInput({
        ...range,
        granularity,
        location_id: 3,
    });
    return periodText(result.data?.[0]?.period);
}

function periodText(
    period: ReadingsPeriod | undefined,
    locale = Locale.English,
): string | undefined {
    return (
        period &&
        readingsPeriodText(textIn(locale, 'sensorHub.series'), period).replace(
            '\u{A0}',
            ' ',
        )
    );
}

describe('the period named beside the high and the low', () => {
    it.each([
        ['raw', '1 h'],
        ['hour', '24 h'],
        ['day', '30 d'],
        ['week', '12 wk'],
        ['month', '12 mo'],
    ] as const)(
        'is the default window of %s points: %s',
        async (step, label) => {
            expect(await labelOf(step, {})).toBe(label);
        },
    );

    it.each([
        [1, '24 h'],
        [2, '2 d'],
        [7, '7 d'],
        [90, '90 d'],
    ])('is the chosen range of %i whole days: %s', async (days, label) => {
        const range = {
            date_from: new Date(TO.getTime() - days * DAY_MS),
            date_to: new Date(TO.getTime() - 1),
        };
        expect(await labelOf('hour', range)).toBe(label);
    });

    it.each([
        [365, '12 mo'],
        [1278, '3.5 yr'],
        [3652, '10 yr'],
    ])('reads long ranges of %i days as %s', async (days, label) => {
        const range = {
            date_from: new Date(TO.getTime() - days * DAY_MS),
            date_to: TO,
        };
        expect(await labelOf('month', range)).toBe(label);
    });

    it('reads in Dutch with a Dutch decimal', () => {
        expect(periodText({ count: 3.5, unit: 'year' }, Locale.Dutch)).toBe(
            '3,5 jr',
        );
    });

    it('covers only the points that are left when the oldest are cut off', async () => {
        const { series } = await seriesOf({ 1: 10_801, 2: 1 }, 'raw');
        expect(series[0]?.is_truncated).toBe(true);
        expect(periodText(series[0]?.period)).toBe('46 h');
        expect(periodText(series[1]?.period)).toBe('2 d');
    });
});
