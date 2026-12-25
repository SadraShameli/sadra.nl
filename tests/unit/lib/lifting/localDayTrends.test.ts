import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    bestE1rmByLocalDay,
    tonnageByLocalDay,
    tonnageByLocalWeek,
} from '~/lib/lifting/localDayTrends';

const HALF_PAST_MIDNIGHT = new Date('2026-05-30T22:30:00Z');
const SAME_EVENING = new Date('2026-05-31T18:00:00Z');

beforeEach(() => {
    vi.stubEnv('TZ', 'Europe/Amsterdam');
});

afterEach(() => {
    vi.unstubAllEnvs();
});

describe('lifting totals per local day', () => {
    it('counts a session after midnight on the day the lifter trained', () => {
        expect(
            tonnageByLocalDay([
                { startedAt: HALF_PAST_MIDNIGHT, tonnageKg: 100 },
                { startedAt: SAME_EVENING, tonnageKg: 50 },
            ]),
        ).toEqual(new Map([['2026-05-31', 150]]));
    });

    it('keeps the best estimate of a local day, oldest day first', () => {
        expect(
            bestE1rmByLocalDay([
                { e1rm: 90, startedAt: new Date('2026-05-29T10:00:00Z') },
                { e1rm: 100, startedAt: HALF_PAST_MIDNIGHT },
                { e1rm: 95, startedAt: SAME_EVENING },
            ]),
        ).toEqual([
            { date: '2026-05-29', e1rm: 90 },
            { date: '2026-05-31', e1rm: 100 },
        ]);
    });
});

describe('tonnageByLocalWeek', () => {
    const sessions = [
        { startedAt: new Date('2026-06-07T22:30:00Z'), tonnageKg: 100 },
        { startedAt: new Date('2026-06-07T10:00:00Z'), tonnageKg: 40 },
        { startedAt: new Date('2026-05-26T10:00:00Z'), tonnageKg: 10 },
    ];
    const span = {
        from: new Date('2026-05-27T10:00:00Z'),
        to: new Date('2026-06-10T10:00:00Z'),
    };

    it('adds up whole local weeks and keeps weeks without training', () => {
        expect(
            tonnageByLocalWeek(sessions, { ...span, weekStart: 'mon' }),
        ).toEqual([
            {
                from: '2026-05-25',
                to: '2026-05-31',
                tonnageKg: 10,
                workouts: 1,
            },
            {
                from: '2026-06-01',
                to: '2026-06-07',
                tonnageKg: 40,
                workouts: 1,
            },
            {
                from: '2026-06-08',
                to: '2026-06-14',
                tonnageKg: 100,
                workouts: 1,
            },
        ]);
    });

    it('starts the week on Sunday when the lifter does', () => {
        expect(
            tonnageByLocalWeek(sessions, { ...span, weekStart: 'sun' }).map(
                ({ from, tonnageKg }) => [from, tonnageKg],
            ),
        ).toEqual([
            ['2026-05-24', 10],
            ['2026-05-31', 0],
            ['2026-06-07', 140],
        ]);
    });
});
