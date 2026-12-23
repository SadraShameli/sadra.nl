import { describe, expect, it } from 'vitest';

import { FirmId, TradeifyVariant } from '~/lib/prop-calculator/core';
import { Tradeify } from '~/lib/prop-calculator/firms/tradeify/Tradeify';

const tradeify = new Tradeify();

function feesOf(variant: TradeifyVariant) {
    const plan = tradeify.findPlan({
        accountSize: 50_000,
        firm: FirmId.Tradeify,
        variant,
    });
    if (!plan) throw new Error(`tradeify ${variant} missing`);
    return plan.fees;
}

describe('Tradeify Select 50K at 40% consistency (tradeify.co, read 2026-12-23)', () => {
    it.each([TradeifyVariant.SelectFlex, TradeifyVariant.SelectDaily])(
        '%s charges a 174 dollar eval and a 119 dollar reset',
        (variant) => {
            const fees = feesOf(variant);
            expect(fees.oneTimeEval).toBe(174);
            expect(fees.reset).toBe(119);
        },
    );

    it('Growth keeps its $145 eval and $95 reset', () => {
        const fees = feesOf(TradeifyVariant.Growth);
        expect(fees.oneTimeEval).toBe(145);
        expect(fees.reset).toBe(95);
    });
});
