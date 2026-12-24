import { describe, expect, it } from 'vitest';

import {
    ApexVariant,
    FirmId,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator/core';
import { findFirm } from '~/lib/prop-calculator/firms';
import { simulatePortfolioTimeline } from '~/lib/prop-calculator/portfolioTimeline';

const plan = findFirm(FirmId.Apex)?.findPlan({
    accountSize: 50_000,
    firm: FirmId.Apex,
    variant: ApexVariant.Eod,
});
if (plan === undefined) throw new Error('Apex EOD 50K plan not found');

const INPUTS = {
    accounts: 2,
    maxEvalDays: 60,
    plan,
    riskPerTrade: 300,
    rrRatio: 2,
    seed: 11,
    tradesPerDay: 3,
    trials: 60,
    winrate: 0.6,
} as const;

function finalPayout(liveTransferHazard?: Fraction0to1): number {
    const out = simulatePortfolioTimeline({ ...INPUTS, liveTransferHazard });
    return out.payoutP50.at(-1) ?? 0;
}

describe('simulatePortfolioTimeline prices the live-transfer hazard (PT-73b)', () => {
    it('draws nothing at a hazard of zero, so every figure stays the same', () => {
        expect(
            simulatePortfolioTimeline({
                ...INPUTS,
                liveTransferHazard: fraction(0),
            }),
        ).toEqual(simulatePortfolioTimeline(INPUTS));
    });

    it('pays less the likelier each paid payout sends the account live', () => {
        const none = finalPayout();
        const some = finalPayout(fraction(0.3));
        const always = finalPayout(fraction(1));

        expect(none).toBeGreaterThan(some);
        expect(some).toBeGreaterThan(always);
        expect(always).toBeGreaterThan(0);
    });

    it('is deterministic for one seed', () => {
        expect(finalPayout(fraction(0.3))).toBe(finalPayout(fraction(0.3)));
    });
});
