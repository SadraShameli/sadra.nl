import { describe, expect, it } from 'vitest';

import {
    ApexVariant,
    FirmId,
    TRADING_DAYS_PER_MONTH,
} from '~/lib/prop-calculator/core';
import { findFirm } from '~/lib/prop-calculator/firms';
import { runAccountTimeline } from '~/lib/prop-calculator/portfolioTimeline';
import { deriveSubSeed, mulberry32 } from '~/lib/prop-calculator/rng';
import { simulate } from '~/lib/prop-calculator/simulator';
import { mean, standardDeviation } from '~/lib/prop-calculator/stats';

const UNTIL_THE_ACCOUNT_ENDS = 2000;
const MANY_YEARS = 252 * 12;
const TIMELINES = 160;

function apexEod() {
    const plan = findFirm(FirmId.Apex)?.findPlan({
        accountSize: 50_000,
        firm: FirmId.Apex,
        variant: ApexVariant.Eod,
    });
    if (!plan) throw new Error('Apex 50K EOD plan not found');
    return plan;
}

const INPUTS = {
    maxEvalDays: 60,
    plan: apexEod(),
    riskPerTrade: 250,
    rrRatio: 2,
    tradesPerDay: 1,
    winrate: 0.4,
} as const;

function simulatorAt(fundedHorizonDays: number) {
    return simulate({
        ...INPUTS,
        fundedHorizonDays,
        rebuyLagDays: 0,
        seed: 11,
        trials: 4000,
    }).estimates.expectedMonthlyRealizedNet;
}

describe('cash flow and the simulator with equal inputs', () => {
    const monthlyNets = Array.from({ length: TIMELINES }, (_, index) => {
        const { cumulativeNet } = runAccountTimeline({
            ...INPUTS,
            dayBudget: MANY_YEARS,
            rng: mulberry32(deriveSubSeed(7, index, 0)),
        });
        return (
            ((cumulativeNet.at(-1) ?? 0) * TRADING_DAYS_PER_MONTH) / MANY_YEARS
        );
    });
    const cashFlow = mean(monthlyNets);
    const cashFlowError = standardDeviation(monthlyNets) / Math.sqrt(TIMELINES);

    it('earn the same per month when the simulator also keeps each account until it ends', () => {
        const simulator = simulatorAt(UNTIL_THE_ACCOUNT_ENDS);

        expect(Math.abs(cashFlow - simulator.value)).toBeLessThan(
            3 * Math.hypot(cashFlowError, simulator.standardError),
        );
    });

    it('differ only because the simulator stops a funded account after 60 days', () => {
        const simulator = simulatorAt(60);

        expect(simulator.value).toBeLessThan(0);
        expect(cashFlow - simulator.value).toBeGreaterThan(
            3 * Math.hypot(cashFlowError, simulator.standardError),
        );
    });
});
