import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AdherenceRange, planAdherence } from '~/lib/dashboard';

import { assessment } from './overviewFixtures';

const NOW = new Date('2026-12-23T12:00:00Z');

describe('planAdherence', () => {
    beforeEach(() => {
        vi.stubEnv('TZ', 'Europe/Amsterdam');
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it.each([
        {
            bars: 7,
            first: '2026-12-16T23:00:00.000Z',
            last: '2026-12-22T23:00:00.000Z',
            range: AdherenceRange.Days7,
        },
        {
            bars: 4,
            first: '2026-11-25T23:00:00.000Z',
            last: '2026-12-16T23:00:00.000Z',
            range: AdherenceRange.Days28,
        },
        {
            bars: 13,
            first: '2026-09-23T22:00:00.000Z',
            last: '2026-12-16T23:00:00.000Z',
            range: AdherenceRange.Days90,
        },
    ])('draws $bars bars for $range', ({ bars, first, last, range }) => {
        const result = planAdherence([], range, NOW);
        expect(result.bars).toHaveLength(bars);
        expect(result.bars[0]?.date.toISOString()).toBe(first);
        expect(result.bars.at(-1)?.date.toISOString()).toBe(last);
        expect(result).toMatchObject({ deviations: [], followed: 0, total: 0 });
    });

    it('counts only real trades with a recorded answer', () => {
        const result = planAdherence(
            [
                assessment({ outcome: 'win' }),
                assessment({ followedPlan: false, outcome: 'loss' }),
                assessment({ outcome: 'breakeven' }),
                assessment({ outcome: 'no-trade' }),
                assessment({ outcome: null }),
                assessment({ followedPlan: null }),
            ],
            AdherenceRange.Days7,
            NOW,
        );
        expect(result).toMatchObject({ followed: 2, total: 3 });
        expect(result.bars.at(-1)).toMatchObject({ followed: 2, total: 3 });
    });

    it('puts a trade in the bar of its local week across the clock change', () => {
        const createdAt = new Date('2026-10-28T22:59:59Z');
        const result = planAdherence(
            [assessment({ createdAt })],
            AdherenceRange.Days90,
            NOW,
        );
        const filled = result.bars.filter(({ total }) => total > 0);
        expect(filled.map(({ date }) => date.toISOString())).toEqual([
            '2026-10-21T22:00:00.000Z',
        ]);
    });

    it('leaves out trades before the range in the bars, totals and deviations', () => {
        const result = planAdherence(
            [
                assessment({
                    createdAt: new Date('2026-12-16T22:59:59Z'),
                    executionDeviations: ['entered-late'],
                    followedPlan: false,
                }),
            ],
            AdherenceRange.Days7,
            NOW,
        );
        expect(result).toMatchObject({ deviations: [], total: 0 });
    });

    it('lists the 3 most common deviations by number of trades', () => {
        const result = planAdherence(
            [
                assessment({
                    executionDeviations: [
                        'entered-late',
                        'entered-late',
                        'chased-entry',
                    ],
                    followedPlan: false,
                }),
                assessment({
                    executionDeviations: ['sized-up', 'moved-stop-early'],
                    followedPlan: false,
                }),
                assessment({
                    executionDeviations: ['moved-stop-early', 'chased-entry'],
                    followedPlan: false,
                }),
            ],
            AdherenceRange.Days7,
            NOW,
        );
        expect(result.deviations).toEqual([
            { deviation: 'moved-stop-early', trades: 2 },
            { deviation: 'chased-entry', trades: 2 },
            { deviation: 'sized-up', trades: 1 },
        ]);
    });
});
