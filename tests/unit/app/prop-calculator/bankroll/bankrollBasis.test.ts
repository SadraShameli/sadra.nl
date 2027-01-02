import { describe, expect, it } from 'vitest';

import {
    type BankrollCalculatorInputs,
    bankrollDistributionBatchRequest,
    bankrollExplicitBatchRequest,
    bankrollLeversRequest,
    bankrollProjectionRequest,
    bankrollSameEvRequest,
    bankrollSpendPayoutCurveRequest,
    bankrollVariantFor,
    bankrollVariantWithFundedRisk,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollModel';
import { defaultCalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import { copySplitRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/copySplitModel';
import { takeProfitWhatIfRequest } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/takeProfitWhatIfModel';
import {
    computeToolsResult,
    handleToolsMessage,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorker';
import {
    type BankrollAttemptOutcomes,
    type BankrollPlanVariantInputs,
    ToolsRequestKind,
    ToolsResponseKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { errorText } from '~/lib/i18n/ErrorText';
import {
    DayStopRuleKind,
    dollars,
    fraction,
    PolicySizing,
    RungSizing,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import { DEFAULT_COPY_SPLIT_FUNDED } from '~/lib/prop-calculator/advisor/policy';

const ATTEMPTS = 20;
const LADDER = {
    ladder: [400, 200],
    maxLossesPerDay: null,
    sizing: PolicySizing.ContractCapped,
    stopRule: { kind: DayStopRuleKind.None },
} as const;

const SITUATIONS: readonly [string, Partial<BankrollCalculatorInputs>][] = [
    ['an empty payout and cushion', {}],
    [
        'a typed payout and cushion',
        { payoutRequestSize: 1000, retainedCushion: 3000 },
    ],
    [
        'a 50% coupon on the eval',
        { evalDiscountPercent: 50, linkActivationDiscount: false },
    ],
    [
        'an applied eval ladder',
        {
            evalDayPolicy: LADDER,
            rungSizing: RungSizing.SkipIfUnaffordable,
        },
    ],
    ['a chance to go live', { liveTransferHazard: 0.5 }],
    ['copied accounts', { copyAccounts: 2 }],
];

function attemptCostOfCurve(variant: BankrollPlanVariantInputs): number {
    const result = computeToolsResult(
        bankrollSpendPayoutCurveRequest(variant, [20_000], 1),
    );
    if (result.kind !== ToolsResponseKind.SpendPayoutCurve) {
        throw new Error('expected the curve of the budgets');
    }
    return result.attemptCost;
}

function comparisonsOf(variant: BankrollPlanVariantInputs) {
    return [
        computeToolsResult(
            bankrollSameEvRequest([variant, variant], dollars(5000), 1),
        ),
        computeToolsResult(
            bankrollLeversRequest(
                variant,
                dollars(5000),
                { requestSizes: null, risks: [200], tradesPerDay: null },
                1,
            ),
        ),
    ];
}

function copySplitOf(variant: BankrollPlanVariantInputs) {
    return computeToolsResult(
        copySplitRequest(
            bankrollVariantWithFundedRisk(variant, 250),
            { splits: [1, 2], totalRisk: 500 },
            SizingObjective.MonthlyNet,
            DEFAULT_COPY_SPLIT_FUNDED,
            1,
        ),
    );
}

function firstCard(variant: BankrollPlanVariantInputs) {
    const outcomes = firstCardOutcomes(variant);
    const request = bankrollDistributionBatchRequest(
        outcomes,
        dollars(outcomes.costPerAttempt * (ATTEMPTS + 0.5)),
        variant.base.seed,
        2,
    );
    return { lossProbability: lossProbabilityOf(request), outcomes };
}

function firstCardOutcomes(
    variant: BankrollPlanVariantInputs,
): BankrollAttemptOutcomes {
    const result = computeToolsResult({
        kind: ToolsRequestKind.AttemptOutcomes,
        runId: 1,
        variant,
    });
    if (result.kind !== ToolsResponseKind.AttemptOutcomes) {
        throw new Error('expected the outcomes of the attempts');
    }
    return result.outcomes;
}

function lossProbabilityOf(request: unknown): null | number {
    const result = computeToolsResult(request);
    if (result.kind !== ToolsResponseKind.Batch) {
        throw new Error('expected the price of a batch');
    }
    return result.result.lossProbability;
}

function projectionOf(variant: BankrollPlanVariantInputs) {
    const result = computeToolsResult(
        bankrollProjectionRequest(
            variant,
            {
                capacity: 1,
                horizonDays: 60,
                monthlyBudget: null,
                payoutLagDays: 0,
                reinvestFraction: fraction(0),
                roundBudget: null,
                start: dollars(5000),
            },
            1,
        ),
    );
    if (result.kind !== ToolsResponseKind.Projection) {
        throw new Error('expected a look ahead');
    }
    return result.result;
}

function takeProfitRowsOf(variant: BankrollPlanVariantInputs) {
    return computeToolsResult(
        takeProfitWhatIfRequest(
            variant,
            { anchorRrRatio: 2, rrCandidates: [1, 2] },
            1,
        ),
    );
}

function variantOf(
    overrides: Partial<BankrollCalculatorInputs> = {},
): BankrollPlanVariantInputs {
    return bankrollVariantFor(
        {
            ...defaultCalculatorState(),
            trials: 200,
            winrate: 0.45,
            ...overrides,
        },
        DEFAULT_RULEBOOK,
    );
}

describe('every card of the bankroll page counts with the same basis', () => {
    it.each(SITUATIONS)(
        'gives one attempt cost and one chance of a loss with %s',
        (_situation, overrides) => {
            const variant = variantOf(overrides);
            const { lossProbability, outcomes } = firstCard(variant);

            expect(lossProbability).not.toBeNull();
            expect(lossProbability).toBe(
                lossProbabilityOf(
                    bankrollExplicitBatchRequest(variant, ATTEMPTS, 3),
                ),
            );
            expect(outcomes.costPerAttempt).toBe(attemptCostOfCurve(variant));
        },
    );

    it.each(SITUATIONS.slice(1))(
        'lets %s change the figures of the first card',
        (_situation, overrides) => {
            expect(
                firstCardOutcomes(variantOf(overrides)).netValues,
            ).not.toEqual(firstCardOutcomes(variantOf()).netValues);
        },
    );

    it('shows the chance of a loss of the payout and cushion it names when both are left empty', () => {
        const { requestCents } = DEFAULT_RULEBOOK.payout;
        const empty = variantOf();
        const typed = variantOf({
            payoutRequestSize: requestCents / 100,
            retainedCushion: 2000,
        });

        expect(firstCard(empty)).toEqual(firstCard(typed));
        expect(firstCard(empty).lossProbability).toBeGreaterThan(0.75);
    });

    it('takes the coupon off the cost of an attempt and off the look ahead', () => {
        const full = variantOf();
        const discounted = variantOf({ evalDiscountPercent: 50 });

        expect(attemptCostOfCurve(discounted)).toBeLessThan(
            attemptCostOfCurve(full),
        );
        expect(projectionOf(discounted).cumulativeSpendP50[1]).toBeLessThan(
            projectionOf(full).cumulativeSpendP50[1] ?? 0,
        );
    });

    it('names the eval ladder in the assumptions of the look ahead', () => {
        expect(
            projectionOf(variantOf({ evalDayPolicy: LADDER })).assumptions
                .evaluation?.risks,
        ).toEqual(LADDER.ladder);
    });

    it('says that fewer accounts at the same time than copied accounts cannot be looked ahead', () => {
        const request = bankrollProjectionRequest(
            variantOf({ copyAccounts: 3 }),
            {
                capacity: 2,
                horizonDays: 60,
                monthlyBudget: null,
                payoutLagDays: 0,
                reinvestFraction: fraction(0),
                roundBudget: null,
                start: dollars(5000),
            },
            1,
        );
        expect(handleToolsMessage(request)).toEqual({
            kind: ToolsResponseKind.Failed,
            reason: errorText('propTools.worker.copiesAboveLimit', {
                copies: '3',
            }),
            runId: 1,
        });
    });

    it('counts the coupon and the ladder in the risk comparison and the what-if rows', () => {
        const plain = comparisonsOf(variantOf());
        for (const overrides of [
            { evalDiscountPercent: 50 },
            { evalDayPolicy: LADDER },
        ]) {
            const applied = comparisonsOf(variantOf(overrides));
            expect(applied[0]).not.toEqual(plain[0]);
            expect(applied[1]).not.toEqual(plain[1]);
        }
    });
});

describe('the other tools that start from the bankroll variant', () => {
    const plain = variantOf();
    const applied = variantOf({
        copyAccounts: 2,
        evalDayPolicy: LADDER,
        evalDiscountPercent: 50,
        liveTransferHazard: 0.5,
        rungSizing: RungSizing.SkipIfUnaffordable,
    });

    it('keeps the take profit rows as they were', () => {
        const rows = takeProfitRowsOf(plain);
        expect(rows.kind).toBe(ToolsResponseKind.TakeProfitRows);
        expect(takeProfitRowsOf(applied)).toEqual(rows);
    });

    it('keeps the split over copied accounts as it was', () => {
        const split = copySplitOf(plain);
        expect(split.kind).toBe(ToolsResponseKind.CopySplit);
        expect(copySplitOf(applied)).toEqual(split);
    });
});
