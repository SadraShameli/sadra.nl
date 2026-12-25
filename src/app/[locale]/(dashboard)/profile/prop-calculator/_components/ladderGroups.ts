import {
    type LadderScore,
    type LadderScoreRanking,
    ladderSum,
} from '~/lib/prop-calculator';

export interface LadderGroup {
    readonly isCheapest: boolean;
    readonly isFastest: boolean;
    readonly score: LadderScore;
    readonly scores: readonly LadderScore[];
}

const BEST_PER_RANKING = 10;

export function ladderGroupsOf({
    byCost,
    byPassRate,
    bySpeed,
}: Pick<
    LadderScoreRanking,
    'byCost' | 'byPassRate' | 'bySpeed'
>): LadderGroup[] {
    const outcomes = Map.groupBy(bySpeed, outcomeKey);
    const shown = new Set(
        [bySpeed, byCost, byPassRate].flatMap((scores) =>
            [...new Set(scores.map(outcomeKey))].slice(0, BEST_PER_RANKING),
        ),
    );
    return [...shown].map((key) => {
        const scores = (outcomes.get(key) ?? []).toSorted(byLadder);
        const [score] = scores;
        if (score === undefined) {
            throw new Error(`no ladder is known for the outcome ${key}`);
        }
        return {
            isCheapest: score.costPerFunded === byCost[0]?.costPerFunded,
            isFastest:
                score.expectedDaysToFunded === bySpeed[0]?.expectedDaysToFunded,
            score,
            scores,
        };
    });
}

function byLadder(
    { ladder: left }: LadderScore,
    { ladder: right }: LadderScore,
): number {
    const difference = ladderSum(left) - ladderSum(right);
    if (difference !== 0) return difference;
    const slot = left.findIndex((risk, index) => risk !== right[index]);
    return slot === -1 ? 0 : (left[slot] ?? 0) - (right[slot] ?? 0);
}

function outcomeKey(score: LadderScore): string {
    return [
        score.passRate,
        score.expectedDaysToFunded,
        score.costPerFunded,
    ].join('|');
}
