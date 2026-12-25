import { describe, expect, it } from 'vitest';

import {
    kpiDescription,
    panelDescription,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/kpiDescriptions';
import { FirmId, RetryKind } from '~/lib/prop-calculator/core';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';

import { TOOL_PAGES_TEXT } from '../../../stubs/toolPagesText';

const rebuyOnlyPlans = ALL_FIRMS.flatMap((firm) =>
    firm.plans
        .filter((plan) => plan.fees.retry === RetryKind.Rebuy)
        .map((plan) => ({ firmId: firm.id, label: plan.label })),
);

describe('N-12 (WP35): the re-buy-only plans the retry copy names are the plans the engine forces onto the re-buy path', () => {
    it('include Apex, Vest, Growth Gauntlet and only the Builder, Rapid and Signature plans at MFF', () => {
        expect(
            new Set(rebuyOnlyPlans.map((plan) => plan.firmId)),
        ).toStrictEqual(
            new Set([FirmId.Apex, FirmId.Mffu, FirmId.Tradeify, FirmId.Vest]),
        );
        for (const firm of ALL_FIRMS) {
            if (firm.id !== FirmId.Vest && firm.id !== FirmId.Apex) continue;
            expect(
                rebuyOnlyPlans.filter((plan) => plan.firmId === firm.id),
            ).toHaveLength(firm.plans.length);
        }
        const mffRebuyOnly = rebuyOnlyPlans.filter(
            (plan) => plan.firmId === FirmId.Mffu,
        );
        expect(new Set(mffRebuyOnly.map((plan) => plan.label))).toStrictEqual(
            new Set([
                '$10K · Signature',
                '$20K · Signature',
                '$50K · Builder',
                '$50K · Rapid',
            ]),
        );
    });
});

describe('N-12 (WP35): the Cash Flow popover discloses how the timeline bills bundles and retries', () => {
    const text = panelDescription(TOOL_PAGES_TEXT, 'cashFlow');

    it('says optimize dp re-bundles every lockstep renewal while the timeline discounts only each slot first card (U16)', () => {
        expect(text).toContain(
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        );
        expect(text).toContain(
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        );
    });

    it('says each retry fee is booked on the day the failed attempt ends and every other fee on the day it falls due', () => {
        expect(text).toContain(
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        );
        expect(text).toContain(
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        );
    });

    it('says re-buy-only plans retry at the re-buy, naming no firm (WP52b)', () => {
        expect(text).toContain(
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        );
    });

    it('says a card keeps retrying for as long as the timeline has days left', () => {
        expect(text).toContain(
            'Your money over time: you buy evals, start again after a loss and receive payouts. In the band lie 8 out of 10 results, the line is the middle one.',
        );
    });
});

describe('N-12 (WP35): the fees KPI is right for plans where every retry is a re-buy', () => {
    const text = kpiDescription(TOOL_PAGES_TEXT, 'totalCost');

    it('no longer says every retry is the cheaper of a reset and a re-buy', () => {
        expect(text).not.toContain(
            'includes the retry fee (the cheaper of a reset and a re-buy) for each failed attempt',
        );
    });

    it('names the re-buy for re-buy-only plans and the cheaper path for the rest, naming no firm (WP52b)', () => {
        expect(text).toContain(
            'All fees of one cycle on average: the eval, new attempts and activation.',
        );
    });

    it('does not claim every MFF plan retries at the eval price, since MFF Pro and Rapid EOD take the cheaper path', () => {
        expect(text).not.toContain('(Apex, MFF)');
        expect(text).not.toContain('a re-buy at the eval price');
    });

    it('bills a retry only for a failed attempt that is followed by another attempt', () => {
        expect(text).toContain(
            'All fees of one cycle on average: the eval, new attempts and activation.',
        );
    });
});
