import { describe, expect, it } from 'vitest';

import {
    edgeReportsOf,
    EdgeShape,
    type ReplayTrade,
} from '~/lib/prop-calculator/replay';

import { moneyPlan, replayOf, tradeOn } from './replayFixtures';

const FIRST_DAY = Date.parse('2024-01-01T00:00:00Z');
const MS_PER_DAY = 86_400_000;
const RESULTS = [2.4, -1.1, -1.1, 0.7, -0.6, 3.1, -1.1, 1.9, -1.1, -0.2];

function dateOf(session: number): string {
    const day = Math.floor(session / 5) * 7 + (session % 5);
    return new Date(FIRST_DAY + day * MS_PER_DAY).toISOString().slice(0, 10);
}

const trades = Array.from({ length: 200 }, (_, index): ReplayTrade => {
    const resultR = RESULTS[index % RESULTS.length] ?? 0;
    return tradeOn(dateOf(index), 14, resultR, {
        bestOpenR: Math.max(0.2, resultR + 0.3),
        costR: 0.1,
        worstOpenR: Math.min(resultR, -0.4),
    });
});

function halved(
    all: readonly ReplayTrade[],
    edgeShape: EdgeShape,
): readonly ReplayTrade[] {
    return replayOf(all, { edgeShape, edgeShare: 0.5 }).trades;
}

const grossMean =
    RESULTS.reduce((sum, result) => sum + result + 0.1, 0) / RESULTS.length;

describe('half of the edge taken away', () => {
    it.each(Object.values(EdgeShape))(
        'leaves half of the mean gross result as %s',
        (shape) => {
            const [report] = edgeReportsOf(halved(trades, shape));
            expect(report?.meanGrossR).toBeCloseTo(grossMean / 2, 9);
            expect(report?.meanR).toBeCloseTo(grossMean / 2 - 0.1, 9);
        },
    );

    it('shrinks every winner by one share and leaves the losers as they were', () => {
        const cut = halved(trades, EdgeShape.SmallerWins);
        const results = trades.map(({ resultR }, index) => ({
            before: resultR,
            now: cut[index]?.resultR ?? NaN,
        }));
        const losers = results.filter(({ before }) => before + 0.1 <= 0);
        expect(losers.map(({ now }) => now)).toEqual(
            losers.map(({ before }) => before),
        );
        const shares = results
            .filter(({ before }) => before + 0.1 > 0)
            .map(({ before, now }) => (now + 0.1) / (before + 0.1));
        for (const share of shares)
            expect(share).toBeCloseTo(shares[0] ?? 0, 9);
    });

    it('turns winners into a full stop with its cost and leaves the losers as they were', () => {
        const replay = replayOf(trades, { blockDays: 200, edgeShare: 0.5 });
        const plan = moneyPlan();
        const known = trades.map(({ resultR }) => resultR);
        const results = new Set<number>();
        const means = Array.from({ length: 400 }, (_, trial) => {
            const cursor = replay.cursor({ plan, seed: 4, trial });
            const seen = Array.from({ length: 200 }, () =>
                cursor.nextSession(),
            ).flat();
            for (const { resultR } of seen) results.add(resultR);
            return (
                seen.reduce((sum, { resultR }) => sum + resultR, 0) /
                seen.length
            );
        });
        const mean = means.reduce((sum, value) => sum + value, 0) / 400;
        expect([...results].toSorted((a, b) => a - b)).toEqual(
            [...new Set(known)].toSorted((a, b) => a - b),
        );
        expect(Math.abs(mean - (grossMean / 2 - 0.1))).toBeLessThan(0.02);
    });

    it('turns the same trades for every account of a trial and others in the next trial', () => {
        const replay = replayOf(trades, { blockDays: 200, edgeShare: 0.5 });
        const resultsOf = (trial: number, startDay: number): number[] => {
            const cursor = replay.cursor({
                plan: moneyPlan(),
                seed: 4,
                startDay,
                trial,
            });
            return Array.from({ length: 100 - startDay }, () =>
                cursor.nextSession(),
            )
                .flat()
                .map(({ resultR }) => resultR);
        };
        expect(resultsOf(0, 30)).toEqual(resultsOf(0, 0).slice(30));
        expect(resultsOf(0, 0)).not.toEqual(resultsOf(1, 0));
    });

    it('leaves a strategy without an edge as it was', () => {
        const flat = trades.map((trade) => ({ ...trade, resultR: -0.5 }));
        for (const shape of Object.values(EdgeShape)) {
            expect(halved(flat, shape)).toEqual(flat);
        }
    });
});
