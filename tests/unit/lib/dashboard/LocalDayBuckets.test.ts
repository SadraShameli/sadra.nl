import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { bucketByLocalDay } from '~/lib/dashboard';

import { assessment, workout } from './overviewFixtures';

describe('bucketByLocalDay', () => {
    beforeEach(() => {
        vi.stubEnv('TZ', 'Europe/Amsterdam');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('returns the last 7 local days, oldest first, ending today', () => {
        const days = bucketByLocalDay({
            assessments: [],
            now: new Date('2026-12-23T12:00:00Z'),
            workouts: [],
        });
        expect(days.map(({ day }) => day.toISOString())).toEqual([
            '2026-12-16T23:00:00.000Z',
            '2026-12-17T23:00:00.000Z',
            '2026-12-18T23:00:00.000Z',
            '2026-12-19T23:00:00.000Z',
            '2026-12-20T23:00:00.000Z',
            '2026-12-21T23:00:00.000Z',
            '2026-12-22T23:00:00.000Z',
        ]);
    });

    it('splits entries at local midnight, not at UTC midnight', () => {
        const days = bucketByLocalDay({
            assessments: [
                assessment({
                    createdAt: new Date('2026-12-22T22:59:59Z'),
                    id: 'before',
                }),
                assessment({
                    createdAt: new Date('2026-12-22T23:00:00Z'),
                    id: 'after',
                }),
            ],
            now: new Date('2026-12-23T12:00:00Z'),
            workouts: [workout()],
        });
        expect(days.at(-2)?.assessments.map(({ id }) => id)).toEqual([
            'before',
        ]);
        expect(days.at(-1)?.assessments.map(({ id }) => id)).toEqual(['after']);
        expect(days.at(-1)?.workouts.map(({ id }) => id)).toEqual(['workout']);
    });

    it('drops entries older than the first day', () => {
        const days = bucketByLocalDay({
            assessments: [
                assessment({ createdAt: new Date('2026-12-16T22:59:59Z') }),
            ],
            now: new Date('2026-12-23T12:00:00Z'),
            workouts: [
                workout({ startedAt: new Date('2026-12-16T22:59:59Z') }),
            ],
        });
        expect(days.flatMap(({ assessments }) => assessments)).toEqual([]);
        expect(days.flatMap(({ workouts }) => workouts)).toEqual([]);
    });

    it.each([
        {
            change: 'the 23 hour spring day',
            end: '2026-03-29T21:59:59Z',
            now: '2026-03-31T12:00:00Z',
            start: '2026-03-28T23:00:00.000Z',
        },
        {
            change: 'the 25 hour autumn day',
            end: '2026-10-25T22:59:59Z',
            now: '2026-10-27T12:00:00Z',
            start: '2026-10-24T22:00:00.000Z',
        },
    ])('keeps $change whole', ({ end, now, start }) => {
        const days = bucketByLocalDay({
            assessments: [assessment({ createdAt: new Date(end) })],
            now: new Date(now),
            workouts: [workout({ startedAt: new Date(start) })],
        });
        expect(days).toHaveLength(7);
        const changeDay = days.find(({ day }) => day.toISOString() === start);
        expect(changeDay?.assessments).toHaveLength(1);
        expect(changeDay?.workouts).toHaveLength(1);
    });
});
