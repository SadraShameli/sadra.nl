import { type ProjectionAssumptions } from '~/lib/prop-calculator/portfolioTimeline';

export const TEST_ASSUMPTIONS: ProjectionAssumptions = {
    evaluation: { rewardRisk: 2, risks: [400], tradesPerDay: 3 },
    funded: { rewardRisk: 2, risks: [250], tradesPerDay: 3 },
    horizonDays: 180,
    winrate: 0.4,
};

export const TEST_ASSUMPTIONS_TEXT =
    'With a win rate of 40%, a reward to risk of 2:1, $400 risk a trade in the eval and $250 when funded and up to 3 trades a day, for 180 trading days.';
