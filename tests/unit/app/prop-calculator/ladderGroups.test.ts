import { describe, expect, it } from 'vitest';

import { ladderGroupsOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderGroups';
import { type LadderScore } from '~/lib/prop-calculator';

function rankingOf(scores: readonly LadderScore[]) {
    return {
        byCost: scores.toSorted((a, b) => a.costPerFunded - b.costPerFunded),
        byPassRate: scores.toSorted((a, b) => b.passRate - a.passRate),
        bySpeed: scores.toSorted(
            (a, b) => a.expectedDaysToFunded - b.expectedDaysToFunded,
        ),
    };
}

function scoreOf(
    ladder: number[],
    days: number,
    cost: number,
    passRate = 0.4,
): LadderScore {
    return {
        costPerFunded: cost,
        costPerFundedStandardError: 20,
        expectedDaysToFunded: days,
        expectedDaysToFundedStandardError: 0.5,
        ladder,
        meanDaysOnFail: 5,
        meanDaysOnPass: 9,
        passRate,
        passRateStandardError: 0.01,
        trials: 2000,
    };
}

describe('ladderGroupsOf', () => {
    it('joins ladders with the same result and shows the smallest one', () => {
        const [group, ...others] = ladderGroupsOf(
            rankingOf([
                scoreOf([800, 300, 100], 8.6, 1545),
                scoreOf([800, 200, 100], 8.6, 1545),
                scoreOf([800, 200, 100, 800], 8.6, 1545),
            ]),
        );
        expect(others).toHaveLength(0);
        expect(group?.score.ladder).toEqual([800, 200, 100]);
        expect(group?.scores.map(({ ladder }) => ladder)).toEqual([
            [800, 200, 100],
            [800, 300, 100],
            [800, 200, 100, 800],
        ]);
    });

    it('marks the fastest and the cheapest result', () => {
        const groups = ladderGroupsOf(
            rankingOf([
                scoreOf([100], 20, 900),
                scoreOf([200], 5, 1500),
                scoreOf([300], 12, 1200),
            ]),
        );
        const marked = groups.map(({ isCheapest, isFastest, score }) => [
            score.ladder[0],
            isFastest,
            isCheapest,
        ]);
        expect(marked).toEqual([
            [200, true, false],
            [300, false, false],
            [100, false, true],
        ]);
    });

    it('keeps the ten best results of each order, however many ladders share one', () => {
        const scores = Array.from({ length: 40 }, (_, index) => index).flatMap(
            (index) => [
                scoreOf([index + 1], index + 1, 1000 - index, 0.3),
                scoreOf([index + 1, 50], index + 1, 1000 - index, 0.3),
            ],
        );
        const groups = ladderGroupsOf(rankingOf(scores));
        expect(groups).toHaveLength(20);
        expect(groups.every((group) => group.scores.length === 2)).toBe(true);
    });

    it('has nothing to show without ladders', () => {
        expect(ladderGroupsOf(rankingOf([]))).toEqual([]);
    });
});
