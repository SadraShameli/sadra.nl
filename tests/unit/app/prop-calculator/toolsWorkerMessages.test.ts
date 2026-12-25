import { describe, expect, it } from 'vitest';

import {
    type BankrollPlanVariantInputs,
    type CopySplitToolsResult,
    parseToolsRequest,
    parseToolsResult,
    runIdOf,
    ToolsRequestKind,
    ToolsResponseKind,
    type ToolsWorkerRequest,
    type ToolsWorkerResult,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import {
    DayStopRuleKind,
    dollars,
    FirmId,
    fraction,
} from '~/lib/prop-calculator';
import {
    DEFAULT_RULEBOOK,
    type DocumentedPolicySpec,
    LifetimePayoutCapBasis,
    RebuyLagBasis,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import {
    type CopySplitBasis,
    CopySplitFundedSource,
    CopySplitRowKind,
    DEFAULT_COPY_SPLIT_FUNDED,
} from '~/lib/prop-calculator/advisor/policy';
import {
    SessionReasonKind,
    ValueAssumptionKind,
    ValueChainStepKind,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import {
    BankrollLeverKind,
    EconomicsReason,
} from '~/lib/prop-calculator/economics';
import {
    type BankrollTimelineResult,
    PurchaseOutlookKind,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';

import { TEST_ASSUMPTIONS } from '../../lib/prop-calculator/fixtures/projectionAssumptions';

const COPY_SPLIT_BASIS: CopySplitBasis = {
    evalStop: null,
    fundedHorizonDays: 30,
    fundedRisk: 250,
    fundedRr: 2,
    fundedSource: CopySplitFundedSource.DefaultRulebook,
    fundedStop: { kind: DayStopRuleKind.None },
    fundedTradesPerDay: 4,
    isFundedRiskGiven: false,
    isLifetimeCapUnchecked: true,
    isSizedInContracts: false,
    measuredRebuyLagDays: null,
    payoutRequest: 500,
    retainedCushionRequest: 2000,
    rr: 2,
    winrate: 0.4,
};

function bankrollPolicy(startingBankroll = 5000) {
    return {
        maxConcurrentAccounts: null,
        monthlyBudget: null,
        payoutLagDays: 0,
        reinvestFraction: fraction(1),
        roundBudget: null,
        startingBankroll: dollars(startingBankroll),
    };
}

function baseVariant(): BankrollPlanVariantInputs {
    return {
        base: {
            fundedHorizonDays: 30,
            maxEvalDays: 30,
            riskPerTrade: 250,
            rrRatio: 2,
            seed: 1,
            tradesPerDay: 1,
            trials: 500,
            winrate: 0.4,
        },
        plan: {
            firmId: FirmId.TopStep,
            optIns: {
                takesFundedReset: false,
                takesOneTimeEarlyWithdrawal: false,
            },
            planSerial: 'topstep-50000-standard-standard',
        },
        policy: {
            commissionPerRoundTrip: 0,
            fundedHorizonDays: 30,
            lifetimePayoutCapBasis:
                LifetimePayoutCapBasis.LiveTriggersNotChecked,
            lifetimePayoutCapOverride: null,
            payoutRequestOverride: 500,
            rebuyLagBasis: RebuyLagBasis.AssumedZero,
            rebuyLagDays: 0,
            retainedCushionRequest: 2000,
        },
    };
}

function documentedPolicySpec(): DocumentedPolicySpec {
    return {
        enginePolicy: baseVariant().policy,
        rulebook: DEFAULT_RULEBOOK,
        run: { maxEvalDays: 30, seed: 1, trials: 500 },
    };
}

function projectionRequest(): ToolsWorkerRequest {
    return {
        bankroll: bankrollPolicy(),
        dayBudget: 180,
        kind: ToolsRequestKind.Projection,
        runId: 1,
        variant: baseVariant(),
    };
}

function spendPayoutCurveRequest(
    overrides: Partial<{ budgets: readonly number[] }> = {},
): ToolsWorkerRequest {
    return {
        budgets: [5000, 10_000, 20_000],
        kind: ToolsRequestKind.SpendPayoutCurve,
        runId: 11,
        variant: baseVariant(),
        ...overrides,
    };
}

function takeProfitRequest(
    overrides: Partial<{
        anchorRrRatio: number;
        rrCandidates: readonly number[];
    }> = {},
): ToolsWorkerRequest {
    return {
        anchorRrRatio: 2,
        kind: ToolsRequestKind.TakeProfitRows,
        rrCandidates: [1, 1.5, 2, 3],
        runId: 1,
        variant: baseVariant(),
        ...overrides,
    };
}

describe('toolsRequestSchema (VD-24)', () => {
    it('parses every request kind and survives a structuredClone round trip', () => {
        const requests: ToolsWorkerRequest[] = [
            projectionRequest(),
            {
                bankroll: bankrollPolicy(),
                dayBudget: 180,
                kind: ToolsRequestKind.TwoStrategies,
                runId: 2,
                variants: [baseVariant(), baseVariant()],
            },
            {
                attempts: 100,
                kind: ToolsRequestKind.Batch,
                runId: 3,
                variant: baseVariant(),
            },
            {
                bankroll: 2000,
                kind: ToolsRequestKind.SameEv,
                runId: 4,
                variants: [baseVariant(), baseVariant()],
            },
            {
                bankroll: 2000,
                kind: ToolsRequestKind.Levers,
                requestSizes: null,
                risks: [125, 375],
                runId: 5,
                tradesPerDay: null,
                variant: baseVariant(),
            },
            {
                dayBudget: 180,
                kind: ToolsRequestKind.NextRound,
                optionA: bankrollPolicy(),
                optionB: bankrollPolicy(6500),
                runId: 6,
                trials: 500,
                variant: baseVariant(),
            },
            {
                anchorRrRatio: 2,
                kind: ToolsRequestKind.TakeProfitRows,
                rrCandidates: [1, 1.5, 2, 3],
                runId: 7,
                variant: baseVariant(),
            },
            spendPayoutCurveRequest(),
            {
                kind: ToolsRequestKind.ValueChain,
                plan: baseVariant().plan,
                runId: 8,
                spec: documentedPolicySpec(),
            },
            {
                kind: ToolsRequestKind.FundedValueEstimate,
                plan: baseVariant().plan,
                runId: 9,
                sampleSize: 12,
                spec: documentedPolicySpec(),
            },
            {
                kind: ToolsRequestKind.FundedValueEstimate,
                plan: baseVariant().plan,
                runId: 10,
                sampleSize: null,
                spec: documentedPolicySpec(),
            },
        ];

        for (const request of requests) {
            const cloned = structuredClone(request);
            expect(parseToolsRequest(cloned)).toEqual(request);
        }
    });

    it('rejects a request with an out-of-range win rate', () => {
        const invalid = {
            ...projectionRequest(),
            variant: {
                ...baseVariant(),
                base: { ...baseVariant().base, winrate: 1.5 },
            },
        };
        expect(() => parseToolsRequest(invalid)).toThrow();
    });

    it('rejects a value request whose spec carries no EnginePolicy', () => {
        const specWithoutPolicy: Record<string, unknown> = {
            ...documentedPolicySpec(),
        };
        delete specWithoutPolicy.enginePolicy;
        for (const kind of [
            ToolsRequestKind.ValueChain,
            ToolsRequestKind.FundedValueEstimate,
        ]) {
            expect(() =>
                parseToolsRequest({
                    kind,
                    plan: baseVariant().plan,
                    runId: 1,
                    sampleSize: null,
                    spec: specWithoutPolicy,
                }),
            ).toThrow();
        }
    });

    it('rejects an unknown kind', () => {
        expect(() =>
            parseToolsRequest({ ...projectionRequest(), kind: 'bogus' }),
        ).toThrow();
    });
});

describe('spendPayoutCurveRequestSchema (PT-82)', () => {
    it.each([
        { budgets: [] },
        { budgets: [0] },
        { budgets: [-500] },
        { budgets: [5000, NaN] },
        {
            budgets: Array.from(
                { length: 11 },
                (_, index) => 1000 * (index + 1),
            ),
        },
    ])('rejects budgets %j', (overrides) => {
        expect(() =>
            parseToolsRequest(spendPayoutCurveRequest(overrides)),
        ).toThrow();
    });

    it('accepts the largest allowed list of budgets', () => {
        const budgets = Array.from(
            { length: 10 },
            (_, index) => 1000 * (index + 1),
        );
        expect(parseToolsRequest(spendPayoutCurveRequest({ budgets }))).toEqual(
            spendPayoutCurveRequest({ budgets }),
        );
    });
});

describe('takeProfitRowsRequestSchema (PT-64c)', () => {
    it('rejects an empty candidate list', () => {
        expect(() =>
            parseToolsRequest(takeProfitRequest({ rrCandidates: [] })),
        ).toThrow();
    });

    it('rejects a non-positive anchor rr', () => {
        expect(() =>
            parseToolsRequest(takeProfitRequest({ anchorRrRatio: 0 })),
        ).toThrow();
    });

    it('rejects a non-positive candidate', () => {
        expect(() =>
            parseToolsRequest(takeProfitRequest({ rrCandidates: [1, -2] })),
        ).toThrow();
    });
});

function monthEndRows() {
    return [
        {
            cashP10: 4800,
            cashP50: 5200,
            cashP90: 5600,
            day: 21,
            month: 1,
            payoutsP50: 900,
            spendP50: 495,
        },
        {
            cashP10: 4500,
            cashP50: 6100,
            cashP90: 7900,
            day: 42,
            month: 2,
            payoutsP50: 1500,
            spendP50: 330,
        },
    ];
}

function timelineResult(): BankrollTimelineResult {
    return {
        assumptions: TEST_ASSUMPTIONS,
        buyingPolicy: {
            accountLimit: 3,
            isDefaultLimit: true,
            liveTransferHazard: null,
            purchase: { kind: PurchaseOutlookKind.Covered },
            waitingLimit: { kind: WaitingLimitKind.Idle, sessions: 5 },
        },
        cardsBoughtP50: 3,
        cashP10: [5000, 4800],
        cashP50: [5000, 5200],
        cashP90: [5000, 5600],
        cumulativeSpendP10: [0, 495],
        cumulativeSpendP50: [0, 495],
        cumulativeSpendP90: [0, 495],
        days: [0, 1],
        finalNetP50: 0,
        measuredCycleDays: 42,
        pathRuin: fraction(0.05),
        payoutP10: [0, 0],
        payoutP50: [0, 0],
        payoutP90: [0, 0],
        pFinalNetNegative: fraction(0.1),
        trials: 2000,
        withdrawnP10: [0, 0],
        withdrawnP50: [0, 0],
        withdrawnP90: [0, 0],
    };
}

function valueChainResponseWith(step: object) {
    return {
        kind: ToolsResponseKind.ValueChain,
        result: { accountValue: null, failedSteps: [], steps: [step] },
        runId: 3,
    };
}

describe('toolsResultSchema (VD-24)', () => {
    it('parses every response kind and survives a structuredClone round trip', () => {
        const results: ToolsWorkerResult[] = [
            {
                kind: ToolsResponseKind.Projection,
                monthEnds: monthEndRows(),
                result: timelineResult(),
                runId: 1,
            },
            {
                kind: ToolsResponseKind.TwoStrategies,
                results: [timelineResult(), timelineResult()],
                runId: 2,
            },
            {
                kind: ToolsResponseKind.Batch,
                result: {
                    crossCheckLossProbability: 0.2,
                    fundedValueToAttemptCostRatio: 1.8,
                    lossProbability: 0.15,
                    lossProbabilityReason: null,
                    lossProbabilityStandardError: 0.02,
                    meanNet: 320,
                },
                runId: 3,
            },
            {
                kind: ToolsResponseKind.SameEv,
                results: [
                    {
                        evPerAttempt: 50,
                        evPerAttemptStandardError: 5,
                        lossRisk: 0.1,
                        noPayoutProbability: 0.4,
                        noPayoutTrials: 200,
                    },
                    {
                        evPerAttempt: 40,
                        evPerAttemptStandardError: 4,
                        lossRisk: 0.2,
                        noPayoutProbability: 0.5,
                        noPayoutTrials: 200,
                    },
                ],
                runId: 4,
            },
            {
                kind: ToolsResponseKind.Levers,
                rows: [],
                runId: 5,
            },
            {
                kind: ToolsResponseKind.NextRound,
                optionA: timelineResult(),
                optionB: timelineResult(),
                runId: 6,
            },
            { kind: ToolsResponseKind.Failed, reason: 'boom', runId: 7 },
            {
                attemptCost: 165,
                kind: ToolsResponseKind.SpendPayoutCurve,
                rows: [
                    {
                        budget: 5000,
                        figures: {
                            attempts: 30,
                            expectedNet: 1200,
                            expectedPayouts: 6150,
                            expectedSpend: 4950,
                            lossProbability: 0.31,
                            lossProbabilityStandardError: 0.0046,
                            netP10: -3000,
                            netP90: 5200,
                        },
                        reason: null,
                    },
                    {
                        budget: 100,
                        figures: null,
                        reason: EconomicsReason.InvalidInput,
                    },
                ],
                runId: 12,
            },
            {
                kind: ToolsResponseKind.TakeProfitRows,
                rows: [
                    {
                        attemptPassProbability: 0.3,
                        daysToPassP50: 12,
                        expectedMonthlyNet: 300,
                        expectedNet: 250,
                        label: 'what-if: win rate derived from your stated point, differs from your fixed 1:2',
                        rrRatio: 1,
                        trials: 2000,
                        winrate: 0.5486,
                    },
                ],
                runId: 8,
            },
            {
                kind: ToolsResponseKind.ValueChain,
                result: {
                    accountValue: null,
                    failedSteps: [],
                    steps: [
                        {
                            assumptions: [],
                            kind: ValueChainStepKind.EvalStart,
                            value: {
                                creditFree: { standardError: 10, value: 100 },
                                creditInclusive: {
                                    standardError: 12,
                                    value: 120,
                                },
                                kind: ValueResultKind.Value,
                                seed: 1,
                                trials: 500,
                            },
                        },
                        {
                            assumptions: [],
                            kind: ValueChainStepKind.FreshFunded,
                            value: {
                                creditFree: { standardError: 20, value: 900 },
                                creditInclusive: {
                                    standardError: 22,
                                    value: 950,
                                },
                                kind: ValueResultKind.Value,
                                seed: 1,
                                trials: 500,
                            },
                        },
                    ],
                },
                runId: 9,
            },
            {
                kind: ToolsResponseKind.FundedValueEstimate,
                result: {
                    dollarSampleRange: null,
                    fundedValue: { standardError: 300, value: 4500 },
                    meanPayoutsPerAccount: { standardError: 0.2, value: 2.1 },
                    payoutCountDistribution: [0.1, 0.4, 0.3, 0.2],
                    probabilityZeroPayouts: { standardError: 0.02, value: 0.1 },
                    sampleRange: {
                        lower: 1.5,
                        sampleSize: 10,
                        upper: 2.7,
                    },
                    seed: 1,
                    trials: 500,
                },
                runId: 10,
            },
            {
                kind: ToolsResponseKind.FundedValueEstimate,
                result: {
                    dollarSampleRange: null,
                    fundedValue: { standardError: 300, value: 4500 },
                    meanPayoutsPerAccount: { standardError: 0.2, value: 2.1 },
                    payoutCountDistribution: [0.1, 0.4, 0.3, 0.2],
                    probabilityZeroPayouts: { standardError: 0.02, value: 0.1 },
                    sampleRange: null,
                    seed: 1,
                    trials: 500,
                },
                runId: 11,
            },
            {
                kind: ToolsResponseKind.FundedValueEstimate,
                result: {
                    dollarSampleRange: {
                        lower: 2100,
                        sampleSize: 10,
                        upper: 6900,
                    },
                    fundedValue: { standardError: 300, value: 4500 },
                    meanPayoutsPerAccount: { standardError: 0.2, value: 2.1 },
                    payoutCountDistribution: [0.1, 0.4, 0.3, 0.2],
                    probabilityZeroPayouts: { standardError: 0.02, value: 0.1 },
                    sampleRange: null,
                    seed: 1,
                    trials: 500,
                },
                runId: 13,
            },
        ];

        for (const result of results) {
            const cloned = structuredClone(result);
            expect(parseToolsResult(cloned)).toEqual(result);
        }
    });

    it('keeps the failed value chain steps and their reasons through the response schema', () => {
        const response = {
            kind: ToolsResponseKind.ValueChain,
            result: {
                accountValue: null,
                failedSteps: [
                    {
                        kind: ValueChainStepKind.FirstPayoutEligible,
                        reason: 'no first-payout-eligible-account',
                    },
                ],
                steps: [],
            },
            runId: 3,
        };

        expect(parseToolsResult(structuredClone(response))).toEqual(response);
    });

    it('keeps the assumptions of a value chain step through the response schema', () => {
        const response = {
            kind: ToolsResponseKind.ValueChain,
            result: {
                accountValue: null,
                failedSteps: [],
                steps: [
                    {
                        assumptions: [
                            {
                                kind: ValueAssumptionKind.EqualSessions,
                                reasons: [
                                    {
                                        kind: SessionReasonKind.DayGate,
                                        sessions: 3,
                                    },
                                ],
                                sessions: 3,
                            },
                            {
                                kind: ValueAssumptionKind.TotalProfit,
                                perSession: 866.67,
                                total: 2600.01,
                            },
                        ],
                        kind: ValueChainStepKind.FirstPayoutEligible,
                        value: {
                            creditFree: { standardError: 10, value: 100 },
                            creditInclusive: { standardError: 12, value: 120 },
                            kind: ValueResultKind.Value,
                            seed: 1,
                            trials: 500,
                        },
                    },
                ],
            },
            runId: 3,
        };

        expect(parseToolsResult(structuredClone(response))).toEqual(response);
    });

    it('rejects a value chain step without its assumptions or with an untyped assumption', () => {
        const value = {
            creditFree: { standardError: 10, value: 100 },
            creditInclusive: { standardError: 12, value: 120 },
            kind: ValueResultKind.Value,
            seed: 1,
            trials: 500,
        };
        expect(() =>
            parseToolsResult(
                valueChainResponseWith({
                    kind: ValueChainStepKind.EvalStart,
                    value,
                }),
            ),
        ).toThrow();
        expect(() =>
            parseToolsResult(
                valueChainResponseWith({
                    assumptions: [3],
                    kind: ValueChainStepKind.EvalStart,
                    value,
                }),
            ),
        ).toThrow();
    });

    it('rejects a failed value chain step with an unknown kind', () => {
        expect(() =>
            parseToolsResult({
                kind: ToolsResponseKind.ValueChain,
                result: {
                    accountValue: null,
                    failedSteps: [{ kind: 'no-such-step', reason: 'x' }],
                    steps: [],
                },
                runId: 3,
            }),
        ).toThrow();
    });

    it('rejects a value chain step with a negative trial count', () => {
        expect(() =>
            parseToolsResult({
                kind: ToolsResponseKind.ValueChain,
                result: {
                    accountValue: null,
                    failedSteps: [],
                    steps: [
                        {
                            assumptions: [],
                            kind: ValueChainStepKind.EvalStart,
                            value: {
                                creditFree: { standardError: 10, value: 100 },
                                creditInclusive: {
                                    standardError: 12,
                                    value: 120,
                                },
                                kind: ValueResultKind.Value,
                                seed: 1,
                                trials: -1,
                            },
                        },
                    ],
                },
                runId: 1,
            }),
        ).toThrow();
    });

    it('rejects a result with a probability outside [0, 1]', () => {
        expect(() =>
            parseToolsResult({
                kind: ToolsResponseKind.Projection,
                result: { ...timelineResult(), pathRuin: 1.2 },
                runId: 1,
            }),
        ).toThrow();
    });

    it('rejects a take-profit row with a win rate outside [0, 1]', () => {
        expect(() =>
            parseToolsResult({
                kind: ToolsResponseKind.TakeProfitRows,
                rows: [
                    {
                        attemptPassProbability: 0.3,
                        daysToPassP50: 12,
                        expectedMonthlyNet: 300,
                        expectedNet: 250,
                        label: 'what-if',
                        rrRatio: 1,
                        trials: 2000,
                        winrate: 1.5,
                    },
                ],
                runId: 1,
            }),
        ).toThrow();
    });

    it('rejects a projection result without its month-end rows', () => {
        expect(() =>
            parseToolsResult({
                kind: ToolsResponseKind.Projection,
                result: timelineResult(),
                runId: 1,
            }),
        ).toThrow();
    });

    it('keeps the month-end rows of a projection in order through the schema', () => {
        const response = {
            kind: ToolsResponseKind.Projection,
            monthEnds: monthEndRows(),
            result: timelineResult(),
            runId: 1,
        };
        const parsed = parseToolsResult(structuredClone(response));
        if (parsed.kind !== ToolsResponseKind.Projection) {
            throw new Error('unreachable');
        }
        expect(parsed.monthEnds.map((row) => row.month)).toEqual([1, 2]);
        expect(parsed.monthEnds[1]).toEqual(monthEndRows()[1]);
    });

    it.each([{ month: 0 }, { month: 1.5 }, { day: -1 }, { cashP50: NaN }])(
        'rejects a month-end row with %j',
        (patch) => {
            expect(() =>
                parseToolsResult({
                    kind: ToolsResponseKind.Projection,
                    monthEnds: [{ ...monthEndRows()[0], ...patch }],
                    result: timelineResult(),
                    runId: 1,
                }),
            ).toThrow();
        },
    );

    it('rejects a spend-vs-payout row whose loss probability is outside [0, 1]', () => {
        expect(() =>
            parseToolsResult({
                attemptCost: 165,
                kind: ToolsResponseKind.SpendPayoutCurve,
                rows: [
                    {
                        budget: 5000,
                        figures: {
                            attempts: 30,
                            expectedNet: 1200,
                            expectedPayouts: 6150,
                            expectedSpend: 4950,
                            lossProbability: 1.4,
                            lossProbabilityStandardError: null,
                            netP10: -3000,
                            netP90: 5200,
                        },
                        reason: null,
                    },
                ],
                runId: 12,
            }),
        ).toThrow();
    });

    it('rejects a funded value estimate without its dollar value or dollar range (PT-81b)', () => {
        const shared = {
            meanPayoutsPerAccount: { standardError: 0.2, value: 2.1 },
            payoutCountDistribution: [1],
            probabilityZeroPayouts: { standardError: 0.02, value: 0.1 },
            sampleRange: null,
            seed: 1,
            trials: 500,
        };
        const withoutValue = { ...shared, dollarSampleRange: null };
        const withoutRange = {
            ...shared,
            fundedValue: { standardError: 300, value: 4500 },
        };
        for (const partial of [withoutValue, withoutRange]) {
            expect(() =>
                parseToolsResult({
                    kind: ToolsResponseKind.FundedValueEstimate,
                    result: partial,
                    runId: 14,
                }),
            ).toThrow();
        }
    });

    it('never carries a label sent with the funded value dollar range', () => {
        const parsed = parseToolsResult({
            kind: ToolsResponseKind.FundedValueEstimate,
            result: {
                dollarSampleRange: {
                    label: 'a guaranteed range',
                    lower: 2100,
                    sampleSize: 10,
                    upper: 6900,
                },
                fundedValue: { standardError: 300, value: 4500 },
                meanPayoutsPerAccount: { standardError: 0.2, value: 2.1 },
                payoutCountDistribution: [1],
                probabilityZeroPayouts: { standardError: 0.02, value: 0.1 },
                sampleRange: null,
                seed: 1,
                trials: 500,
            },
            runId: 13,
        });
        expect(JSON.stringify(parsed)).not.toContain('a guaranteed range');
    });

    it('round trips a lever row that carries a loss-risk delta, and a null one', () => {
        for (const deltaLossProbability of [-0.04, null]) {
            const result: ToolsWorkerResult = {
                kind: ToolsResponseKind.Levers,
                rows: [
                    {
                        deltaEvPerAttempt: 10,
                        deltaLossProbability,
                        deltaMonthlyNet: 50,
                        deltaPassProbability: 0.05,
                        evPerAttempt: 40,
                        kind: BankrollLeverKind.Risk,
                        label: null,
                        lossRisk: 0.2,
                        monthlyNet: 300,
                        passProbability: 0.5,
                        value: 500,
                    },
                ],
                runId: 9,
            };
            expect(parseToolsResult(structuredClone(result))).toEqual(result);
        }
    });

    it('rejects a lever row without its loss-risk delta (PT-81b)', () => {
        expect(() =>
            parseToolsResult({
                kind: ToolsResponseKind.Levers,
                rows: [
                    {
                        deltaEvPerAttempt: 10,
                        deltaMonthlyNet: 50,
                        deltaPassProbability: 0.05,
                        evPerAttempt: 40,
                        kind: BankrollLeverKind.Risk,
                        label: null,
                        lossRisk: 0.2,
                        monthlyNet: 300,
                        passProbability: 0.5,
                        value: 500,
                    },
                ],
                runId: 9,
            }),
        ).toThrow();
    });

    it('round trips a lever row that carries a P(attempt pays) delta', () => {
        const result: ToolsWorkerResult = {
            kind: ToolsResponseKind.Levers,
            rows: [
                {
                    deltaAttemptPaysProbability: 0.125,
                    deltaEvPerAttempt: 10,
                    deltaLossProbability: 0.01,
                    deltaMonthlyNet: 50,
                    deltaPassProbability: 0.05,
                    evPerAttempt: 40,
                    kind: BankrollLeverKind.Risk,
                    label: null,
                    lossRisk: 0.2,
                    monthlyNet: 300,
                    passProbability: 0.5,
                    value: 500,
                },
            ],
            runId: 9,
        };
        const cloned = structuredClone(result);
        const parsed = parseToolsResult(cloned);
        expect(parsed).toEqual(result);
        if (parsed.kind !== ToolsResponseKind.Levers)
            throw new Error('unreachable');
        expect(parsed.rows[0]?.deltaAttemptPaysProbability).toBe(0.125);
    });
});

function copySplitRequest(
    overrides: Partial<{
        objective: SizingObjective;
        splits: number[];
        totalRisk: number;
    }> = {},
): ToolsWorkerRequest {
    return {
        funded: DEFAULT_COPY_SPLIT_FUNDED,
        kind: ToolsRequestKind.CopySplit,
        objective: SizingObjective.MonthlyNet,
        runId: 11,
        splits: [1, 2, 10],
        totalRisk: 2000,
        variant: baseVariant(),
        ...overrides,
    };
}

describe('toolsRequestSchema CopySplit kind (PT-63, F-V24, VD-24)', () => {
    it('parses the request and survives a structuredClone round trip', () => {
        const request = copySplitRequest();
        expect(parseToolsRequest(structuredClone(request))).toEqual(request);
    });

    it('carries every objective, including RuinFirst, which the engine ranks as MonthlyNet', () => {
        for (const objective of Object.values(SizingObjective)) {
            const request = copySplitRequest({ objective });
            expect(parseToolsRequest(request)).toEqual(request);
        }
    });

    it('rejects an unknown objective, an empty or oversized split list and bad splits', () => {
        expect(() =>
            parseToolsRequest({ ...copySplitRequest(), objective: 'fast' }),
        ).toThrow();
        expect(() =>
            parseToolsRequest(copySplitRequest({ splits: [] })),
        ).toThrow();
        expect(() =>
            parseToolsRequest(copySplitRequest({ splits: [1.5] })),
        ).toThrow();
        expect(() =>
            parseToolsRequest(copySplitRequest({ splits: [0] })),
        ).toThrow();
        expect(() =>
            parseToolsRequest(copySplitRequest({ splits: [21] })),
        ).toThrow();
        expect(() =>
            parseToolsRequest(
                copySplitRequest({
                    splits: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
                }),
            ),
        ).toThrow();
    });

    it('rejects a non-positive total risk', () => {
        expect(() =>
            parseToolsRequest(copySplitRequest({ totalRisk: 0 })),
        ).toThrow();
        expect(() =>
            parseToolsRequest(copySplitRequest({ totalRisk: -5 })),
        ).toThrow();
    });
});

describe('toolsResultSchema CopySplit kind (PT-63, F-V24)', () => {
    const result: CopySplitToolsResult = {
        kind: ToolsResponseKind.CopySplit,
        result: {
            basis: COPY_SPLIT_BASIS,
            indistinguishableSplits: [2],
            isObjectiveNotApplicable: false,
            objective: SizingObjective.MonthlyNet,
            requestedObjective: SizingObjective.MonthlyNet,
            rows: [
                {
                    cycleNet: { standardError: 20, value: 150 },
                    daysToPassP50: 8,
                    kind: CopySplitRowKind.Simulated,
                    netPerFeeDollar: 1.5,
                    passRate: 0.4,
                    placement: { contracts: 2, placedRiskPerAccount: 800 },
                    riskPerAccount: 1000,
                    splitCount: 2,
                    totalFees: 100,
                    totalMonthlyNet: { standardError: null, value: 300 },
                    trials: 150,
                },
                {
                    kind: CopySplitRowKind.Refused,
                    reason: 'below one contract',
                    riskPerAccount: 200,
                    splitCount: 10,
                },
            ],
            trialsPerSplit: 150,
        },
        runId: 11,
    };

    it('round trips a simulated and a refused row', () => {
        expect(parseToolsResult(structuredClone(result))).toEqual(result);
    });

    it('rejects a result without its basis or its indistinguishable splits', () => {
        const withoutBasis: Record<string, unknown> = { ...result.result };
        delete withoutBasis.basis;
        expect(() =>
            parseToolsResult({ ...result, result: withoutBasis }),
        ).toThrow();
        const withoutNoise: Record<string, unknown> = { ...result.result };
        delete withoutNoise.indistinguishableSplits;
        expect(() =>
            parseToolsResult({ ...result, result: withoutNoise }),
        ).toThrow();
    });

    it('rejects a non-integer indistinguishable split', () => {
        expect(() =>
            parseToolsResult({
                ...result,
                result: { ...result.result, indistinguishableSplits: [1.5] },
            }),
        ).toThrow();
    });

    it('rejects a row with a pass rate outside [0, 1]', () => {
        const [first, ...rest] = result.result.rows;
        if (first?.kind !== CopySplitRowKind.Simulated) throw new Error('row');
        expect(() =>
            parseToolsResult({
                ...result,
                result: {
                    ...result.result,
                    rows: [{ ...first, passRate: 1.5 }, ...rest],
                },
            }),
        ).toThrow();
    });

    it('rejects a row of an unknown kind', () => {
        expect(() =>
            parseToolsResult({
                ...result,
                result: {
                    ...result.result,
                    rows: [{ kind: 'mystery', splitCount: 1 }],
                },
            }),
        ).toThrow();
    });
});

describe('runIdOf', () => {
    it('reads a numeric runId from an object and nothing else', () => {
        expect(runIdOf({ runId: 7 })).toBe(7);
        expect(runIdOf({ runId: '7' })).toBeNull();
        expect(runIdOf({})).toBeNull();
        expect(runIdOf(null)).toBeNull();
        expect(runIdOf(undefined)).toBeNull();
        expect(runIdOf('runId')).toBeNull();
    });
});
