import { describe, expect, it } from 'vitest';

import {
    FirmId,
    FundedNextVariant,
    LucidVariant,
    MffuVariant,
    type Plan,
    type PlanId,
    serializePlanId,
} from '~/lib/prop-calculator';
import { ALL_FIRMS } from '~/lib/prop-calculator/firms';
import {
    hasEvaluationPlace,
    hasFundedPlace,
} from '~/lib/prop-calculator/firms/PersonLimits';

function planOf(id: PlanId): Plan {
    const plan = ALL_FIRMS.find((firm) => firm.id === id.firm)?.findPlan(id);
    if (plan === undefined) throw new Error(`no ${serializePlanId(id)}`);
    return plan;
}

describe('what one person may hold', () => {
    it('counts evaluations and funded accounts together at Lucid', () => {
        const plan = planOf({
            accountSize: 50_000,
            firm: FirmId.Lucid,
            variant: LucidVariant.Flex,
        });
        expect(
            hasEvaluationPlace(
                FirmId.Lucid,
                [{ evaluations: 6, funded: 3, plan }],
                plan,
            ),
        ).toBe(true);
        expect(
            hasEvaluationPlace(
                FirmId.Lucid,
                [{ evaluations: 5, funded: 5, plan }],
                plan,
            ),
        ).toBe(false);
    });

    it('counts the evaluation capital at FundedNext', () => {
        const plan = planOf({
            accountSize: 50_000,
            firm: FirmId.FundedNext,
            variant: FundedNextVariant.Flex,
        });
        expect(
            hasEvaluationPlace(
                FirmId.FundedNext,
                [{ evaluations: 14, funded: 0, plan }],
                plan,
            ),
        ).toBe(true);
        expect(
            hasEvaluationPlace(
                FirmId.FundedNext,
                [{ evaluations: 15, funded: 0, plan }],
                plan,
            ),
        ).toBe(false);
    });

    it('allows one Signature account at MFFU beside other plans', () => {
        const signature = planOf({
            accountSize: 10_000,
            firm: FirmId.Mffu,
            variant: MffuVariant.Signature,
        });
        const rapid = planOf({
            accountSize: 50_000,
            firm: FirmId.Mffu,
            variant: MffuVariant.Rapid,
        });
        const held = [{ evaluations: 0, funded: 1, plan: signature }];
        expect(hasEvaluationPlace(FirmId.Mffu, held, signature)).toBe(false);
        expect(hasEvaluationPlace(FirmId.Mffu, held, rapid)).toBe(true);
    });

    it('fills the funded places of a firm over its plans together', () => {
        const plan = planOf({
            accountSize: 50_000,
            firm: FirmId.Lucid,
            variant: LucidVariant.Flex,
        });
        const max = plan.maxFundedAccounts;
        expect(
            hasFundedPlace([{ evaluations: 9, funded: max - 1, plan }], plan),
        ).toBe(true);
        expect(
            hasFundedPlace([{ evaluations: 0, funded: max, plan }], plan),
        ).toBe(false);
    });
});
