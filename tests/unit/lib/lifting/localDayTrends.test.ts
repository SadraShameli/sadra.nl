import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    bestE1rmByLocalDay,
    tonnageByLocalDay,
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
