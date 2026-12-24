import { describe, expect, it } from 'vitest';

import {
    dollars,
    FirmId,
    FtmoFuturesVariant,
    type Plan,
    simulate,
} from '~/lib/prop-calculator';
import {
    EvalEnd,
    FarmRiskKind,
    FarmSegments,
} from '~/lib/prop-calculator/farm';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';
import { fixedWinRateTrades } from '~/lib/prop-calculator/replay';

import { replayOf, simInputs } from '../replay/replayFixtures';

const TRIALS = 300;
const FUNDED_DAYS = 120;
const SEED = 3;

function growthWithoutFees(): Plan {
    const plan = ALL_FIRMS.find(
        (firm) => firm.id === FirmId.FtmoFutures,
    )?.findPlan({
        accountSize: 50_000,
        firm: FirmId.FtmoFutures,
        variant: FtmoFuturesVariant.Growth,
    });
    if (plan === undefined) throw new Error('no Growth plan');
    const none = dollars(0);
    return plan.withOverrides({
        fees: {
            activation: none,
            monthlySubscription: none,
            oneTimeEval: none,
            reset: none,
        },
    });
}

describe('one account of a farm', () => {
    it('ends as the same account does in the simulator, payout by payout', () => {
        const plan = growthWithoutFees();
        const replay = replayOf(
            fixedWinRateTrades({
                days: 400,
                firstDay: 17_000,
                rrRatio: 2,
                seed: 2,
                stopPoints: 10,
                tradesPerDay: 3,
                winrate: 0.42,
            }),
        );
        const out = simulate(
            simInputs(plan, {
                fundedHorizonDays: FUNDED_DAYS,
                maxEvalDays: 60,
                replay,
                riskPerTrade: 400,
                seed: SEED,
                trials: TRIALS,
            }),
        );
        const segments = new FarmSegments({
            horizonDays: 60 + FUNDED_DAYS,
            maxEvalDays: 60,
            seed: SEED,
        });
        const stage = {
            giveUpBelowRoom: 0,
            risk: { dollars: 400, kind: FarmRiskKind.Even },
        } as const;
        let passed = 0;
        const nets = Array.from({ length: TRIALS }, (_, trial) => {
            const request = {
                plan,
                replay,
                replayKey: 'one',
                stage,
                stream: 0,
                trial,
            };
            const evaluation = segments.evaluation({ ...request, startDay: 0 });
            if (evaluation.end !== EvalEnd.Passed) return 0;
            passed += 1;
            return segments
                .fundedLife({ ...request, startDay: evaluation.days })
                .payouts.filter(({ day }) => day <= FUNDED_DAYS)
                .reduce((sum, { amount }) => sum + amount, 0);
        });
        expect(passed / TRIALS).toBeCloseTo(out.evalPassProbability, 12);
        expect(passed).toBeGreaterThan(TRIALS / 5);
        expect(Math.max(...nets)).toBeGreaterThan(0);
        for (const [trial, net] of nets.entries()) {
            expect(net).toBeCloseTo(out.netValues[trial] ?? NaN, 6);
        }
    });
});
