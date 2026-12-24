import { type ProjectionAssumptions } from '~/lib/prop-calculator/portfolioTimeline';

export const TEST_ASSUMPTIONS: ProjectionAssumptions = {
    evaluation: { rewardRisk: 2, risks: [400], tradesPerDay: 3 },
    funded: { rewardRisk: 2, risks: [250], tradesPerDay: 3 },
    horizonDays: 180,
    winrate: 0.4,
};

export const TEST_ASSUMPTIONS_TEXT =
    'Assumes a 40.0% win rate, 2:1 reward to risk, $400 risk a trade in the evaluation and $250 funded, up to 3 trades a day, over 180 trading days.';
