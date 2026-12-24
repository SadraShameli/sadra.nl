import { type ToolsText } from './ToolsText';
const MONTHLY_NET_SCORE_MAX = 5;

export function bestExpectedMonthlyNet(
    rows: readonly { out: { expectedMonthlyNet: number } }[],
): number {
    let best = -Infinity;
    for (const row of rows) {
        if (row.out.expectedMonthlyNet > best)
            best = row.out.expectedMonthlyNet;
    }
    return best;
}

export function monthlyNetScoreText({ t }: ToolsText, score: number): string {
    return t('comparison.score', {
        max: String(MONTHLY_NET_SCORE_MAX),
        score: String(score),
    });
}

export function scoreByExpectedMonthlyNet(
    monthlyNet: number,
    bestMonthlyNet: number,
): number {
    return bestMonthlyNet > 0
        ? Math.max(
              1,
              Math.round((monthlyNet / bestMonthlyNet) * MONTHLY_NET_SCORE_MAX),
          )
        : 1;
}
