import { z } from 'zod';

import {
    CorrelationMode,
    type CouponDiscounts,
    type DayPolicy,
    dollars,
    dollarsSchema,
    FirmId,
    fraction,
    type Fraction0to1,
    InstrumentSymbol,
    LiveTransferContinuationKind,
    type MultiAccountResult,
    percentSchema,
    type PlanOptIns,
    RungSizing,
} from '~/lib/prop-calculator';
import {
    type Assumption,
    AssumptionKind,
    assumptionSchema,
    type CumulativePayoutTriggerAssumption,
    type DocumentedPolicySpec,
    documentedPolicySpecSchema,
    type EnginePolicy,
    enginePolicySchema,
    type LiveTransferHazardAssumption,
    rulebookSchema,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import {
    type CopySplitBasis,
    type CopySplitFundedSizing,
    CopySplitFundedSource,
    type CopySplitRefusedRow,
    type CopySplitResult,
    CopySplitRowKind,
    type CopySplitSimulatedRow,
} from '~/lib/prop-calculator/advisor/policy';
import {
    type FundedValueEstimateResult,
    type FundedValueSampleRange,
    valueAssumptionSchema,
    type ValueChainResult,
    type ValueChainStep,
    type ValueChainStepFailure,
    ValueChainStepKind,
    type ValueNotModeledResult,
    type ValueResult,
    ValueResultKind,
    ValueUnavailableReason,
} from '~/lib/prop-calculator/advisor/value';
import {
    BankrollLeverKind,
    BankrollLeverLabel,
    EconomicsReason,
    type ProjectionMonthEnd,
} from '~/lib/prop-calculator/economics';
import {
    type BankrollPolicy,
    type BankrollTimelineResult,
    type PhaseAssumptions,
    type ProjectionAssumptions,
    PurchaseCostKind,
    PurchaseLimitKind,
    type PurchaseOutlook,
    PurchaseOutlookKind,
    type WaitingLimit,
    WaitingLimitKind,
} from '~/lib/prop-calculator/portfolioTimeline';
import { type SimOutputs } from '~/lib/prop-calculator/simulator';
import { type UncertainValue } from '~/lib/prop-calculator/stats';
import { dayPolicySchema, dayStopRuleSchema } from '~/lib/schemas/url';

export enum ToolsRequestKind {
    AttemptOutcomes = 'attempt-outcomes',
    Batch = 'batch',
    CopySplit = 'copy-split',
    DistributionBatch = 'distribution-batch',
    FundedValueEstimate = 'funded-value-estimate',
    Lab = 'lab',
    Levers = 'levers',
    NextRound = 'next-round',
    Projection = 'projection',
    SameEv = 'same-ev',
    SpendPayoutCurve = 'spend-payout-curve',
    TakeProfitRows = 'take-profit-rows',
    TwoStrategies = 'two-strategies',
    ValueChain = 'value-chain',
}

export enum ToolsResponseKind {
    AttemptOutcomes = 'attempt-outcomes',
    Batch = 'batch',
    CopySplit = 'copy-split',
    Failed = 'failed',
    FundedValueEstimate = 'funded-value-estimate',
    Lab = 'lab',
    Levers = 'levers',
    NextRound = 'next-round',
    Projection = 'projection',
    SameEv = 'same-ev',
    SpendPayoutCurve = 'spend-payout-curve',
    TakeProfitRows = 'take-profit-rows',
    TwoStrategies = 'two-strategies',
    ValueChain = 'value-chain',
}

export interface AttemptOutcomesToolsRequest {
    readonly kind: ToolsRequestKind.AttemptOutcomes;
    readonly runId: number;
    readonly variant: BankrollPlanVariantInputs;
}

export type BankrollAttemptOutcomes = Readonly<
    Pick<SimOutputs, 'attemptPaysProbability' | 'costPerAttempt'>
> & {
    readonly estimates: Readonly<
        Pick<SimOutputs['estimates'], 'attemptPaysProbability'>
    >;
    readonly netValues: readonly number[];
};

export interface BankrollLeverRowSummary {
    readonly deltaAttemptPaysProbability?: number;
    readonly deltaEvPerAttempt: number;
    readonly deltaLossProbability: null | number;
    readonly deltaMonthlyNet: number;
    readonly deltaPassProbability: number;
    readonly evPerAttempt: number;
    readonly kind: BankrollLeverKind;
    readonly label: BankrollLeverLabel | null;
    readonly lossRisk: null | number;
    readonly monthlyNet: number;
    readonly passProbability: number;
    readonly value: null | number;
}

export interface BankrollPlanReference {
    readonly firmId: FirmId;
    readonly optIns: PlanOptIns;
    readonly planSerial: string;
}

export interface BankrollPlanVariantInputs {
    readonly base: BankrollBaseInputs;
    readonly copyAccounts?: number;
    readonly discounts?: CouponDiscounts;
    readonly evalDayPolicy?: DayPolicy | undefined;
    readonly liveTransferHazard?: number | undefined;
    readonly plan: BankrollPlanReference;
    readonly policy: EnginePolicy;
    readonly rungSizing?: RungSizing;
}

export interface BatchToolsRequest {
    readonly attempts: number;
    readonly kind: ToolsRequestKind.Batch;
    readonly runId: number;
    readonly variant: BankrollPlanVariantInputs;
}

export interface BatchToolsSummary {
    readonly crossCheckLossProbability: null | number;
    readonly fundedValueToAttemptCostRatio: null | number;
    readonly lossProbability: null | number;
    readonly lossProbabilityReason: EconomicsReason | null;
    readonly lossProbabilityStandardError: null | number;
    readonly meanNet: null | number;
}

export interface CopySplitToolsRequest {
    readonly funded: CopySplitFundedSizing;
    readonly kind: ToolsRequestKind.CopySplit;
    readonly objective: SizingObjective;
    readonly runId: number;
    readonly splits: readonly number[];
    readonly totalRisk: number;
    readonly variant: BankrollPlanVariantInputs;
}

export interface CopySplitToolsResult {
    readonly kind: ToolsResponseKind.CopySplit;
    readonly result: CopySplitResult;
    readonly runId: number;
}

export interface DistributionBatchToolsRequest {
    readonly attempts: number;
    readonly costPerAttempt: number;
    readonly kind: ToolsRequestKind.DistributionBatch;
    readonly netValues: readonly number[];
    readonly runId: number;
    readonly seed: number;
}

export interface FundedValueEstimateToolsRequest {
    readonly kind: ToolsRequestKind.FundedValueEstimate;
    readonly plan: BankrollPlanReference;
    readonly runId: number;
    readonly sampleSize: null | number;
    readonly spec: DocumentedPolicySpec;
}

export interface LabRunInputs {
    readonly activationDiscountPercent: number;
    readonly commissionPerRoundTrip: number;
    readonly discountPercent: number;
    readonly fundedHorizonDays: number;
    readonly idleDayProbability?: number;
    readonly linkActivationDiscount: boolean;
    readonly liveTransferHazard?: number;
    readonly maxEvalDays: number;
    readonly minRetainedCushion?: number;
    readonly monthlySubscriptionDiscountPercent: number;
    readonly payoutRequestSize?: number;
    readonly plan: BankrollPlanReference;
    readonly resetDiscountPercent: number;
    readonly rungSizing?: RungSizing;
    readonly seed: number;
}

export interface LabScenarioInputs {
    readonly accounts: number;
    readonly correlation: CorrelationMode;
    readonly dayStop: z.infer<typeof dayStopRuleSchema>;
    readonly groups: number;
    readonly instrument: InstrumentSymbol | null;
    readonly riskPerTrade: number;
    readonly rrRatio: number;
    readonly stopPoints: null | number;
    readonly tradesPerDay: number;
    readonly winrate: number;
}

export type LabScenarioResult = LabTheoreticalPass &
    MultiAccountResult & {
        lifetimeCapPoolingGap: null | number;
        noTransferMonthlyNet: null | number;
    };

export type LabTheoreticalPass =
    | {
          theoreticalPassProb: Fraction0to1;
          theoreticalPassReason: undefined;
      }
    | {
          theoreticalPassProb: undefined;
          theoreticalPassReason: EconomicsReason;
      };

export interface LabToolsRequest {
    readonly kind: ToolsRequestKind.Lab;
    readonly run: LabRunInputs;
    readonly runId: number;
    readonly scenario: LabScenarioInputs;
}

export interface LeversToolsRequest {
    readonly bankroll: number;
    readonly kind: ToolsRequestKind.Levers;
    readonly requestSizes: null | readonly number[];
    readonly risks: null | readonly number[];
    readonly runId: number;
    readonly tradesPerDay: null | readonly number[];
    readonly variant: BankrollPlanVariantInputs;
}

export interface NextRoundToolsRequest {
    readonly dayBudget: number;
    readonly kind: ToolsRequestKind.NextRound;
    readonly optionA: BankrollPolicy;
    readonly optionB: BankrollPolicy;
    readonly runId: number;
    readonly trials: number;
    readonly variant: BankrollPlanVariantInputs;
}

export interface ProjectionToolsRequest {
    readonly bankroll: BankrollPolicy;
    readonly dayBudget: number;
    readonly kind: ToolsRequestKind.Projection;
    readonly runId: number;
    readonly variant: BankrollPlanVariantInputs;
}

export interface SameEvOutcome {
    readonly evPerAttempt: number;
    readonly evPerAttemptStandardError: null | number;
    readonly lossRisk: null | number;
    readonly noPayoutProbability: null | number;
    readonly noPayoutTrials: null | number;
}

export interface SameEvToolsRequest {
    readonly bankroll: number;
    readonly kind: ToolsRequestKind.SameEv;
    readonly runId: number;
    readonly variants: readonly [
        BankrollPlanVariantInputs,
        BankrollPlanVariantInputs,
    ];
}

export interface SpendPayoutCurveRow {
    readonly budget: number;
    readonly figures: null | SpendPayoutCurveFigures;
    readonly reason: EconomicsReason | null;
}

export interface SpendPayoutCurveToolsRequest {
    readonly budgets: readonly number[];
    readonly kind: ToolsRequestKind.SpendPayoutCurve;
    readonly runId: number;
    readonly variant: BankrollPlanVariantInputs;
}

export interface SpendPayoutCurveToolsResult {
    readonly attemptCost: number;
    readonly kind: ToolsResponseKind.SpendPayoutCurve;
    readonly rows: readonly SpendPayoutCurveRow[];
    readonly runId: number;
}

export interface TakeProfitRowsToolsRequest {
    readonly anchorRrRatio: number;
    readonly kind: ToolsRequestKind.TakeProfitRows;
    readonly rrCandidates: readonly number[];
    readonly runId: number;
    readonly variant: BankrollPlanVariantInputs;
}

export interface TakeProfitRowSummary {
    readonly attemptPassProbability: number;
    readonly daysToPassP50: number;
    readonly expectedMonthlyNet: number;
    readonly expectedNet: number;
    readonly label: string;
    readonly rrRatio: number;
    readonly trials: number;
    readonly winrate: number;
}

export type ToolsWorkerRequest =
    | AttemptOutcomesToolsRequest
    | BatchToolsRequest
    | CopySplitToolsRequest
    | DistributionBatchToolsRequest
    | FundedValueEstimateToolsRequest
    | LabToolsRequest
    | LeversToolsRequest
    | NextRoundToolsRequest
    | ProjectionToolsRequest
    | SameEvToolsRequest
    | SpendPayoutCurveToolsRequest
    | TakeProfitRowsToolsRequest
    | TwoStrategiesToolsRequest
    | ValueChainToolsRequest;

export type ToolsWorkerResult =
    | AttemptOutcomesToolsResult
    | BatchToolsResult
    | CopySplitToolsResult
    | FundedValueEstimateToolsResult
    | LabToolsResult
    | LeversToolsResult
    | NextRoundToolsResult
    | ProjectionToolsResult
    | SameEvToolsResult
    | SpendPayoutCurveToolsResult
    | TakeProfitRowsToolsResult
    | ToolsWorkerFailure
    | TwoStrategiesToolsResult
    | ValueChainToolsResult;

export interface TwoStrategiesToolsRequest {
    readonly bankroll: BankrollPolicy;
    readonly dayBudget: number;
    readonly kind: ToolsRequestKind.TwoStrategies;
    readonly runId: number;
    readonly variants: readonly [
        BankrollPlanVariantInputs,
        BankrollPlanVariantInputs,
    ];
}

export interface ValueChainToolsRequest {
    readonly kind: ToolsRequestKind.ValueChain;
    readonly plan: BankrollPlanReference;
    readonly runId: number;
    readonly spec: DocumentedPolicySpec;
}

interface AttemptOutcomesToolsResult {
    readonly kind: ToolsResponseKind.AttemptOutcomes;
    readonly outcomes: BankrollAttemptOutcomes;
    readonly runId: number;
}

interface BankrollBaseInputs {
    readonly commissionPerRoundTrip?: number;
    readonly dayStop?: z.infer<typeof dayStopRuleSchema>;
    readonly fundedHorizonDays: number;
    readonly fundedRiskPerTrade?: number;
    readonly fundedRrRatio?: number;
    readonly fundedTradesPerDay?: number;
    readonly idleDayProbability?: number;
    readonly instrument?: InstrumentSymbol;
    readonly maxEvalDays: number;
    readonly minRetainedCushion?: number;
    readonly riskPerTrade: number;
    readonly rrRatio: number;
    readonly seed: number;
    readonly stopPoints?: number;
    readonly tradesPerDay: number;
    readonly trials: number;
    readonly winrate: number;
}

interface BatchToolsResult {
    readonly kind: ToolsResponseKind.Batch;
    readonly result: BatchToolsSummary;
    readonly runId: number;
}

interface FundedValueEstimateToolsResult {
    readonly kind: ToolsResponseKind.FundedValueEstimate;
    readonly result: FundedValueEstimateResult;
    readonly runId: number;
}

interface LabToolsResult {
    readonly kind: ToolsResponseKind.Lab;
    readonly result: LabScenarioResult;
    readonly runId: number;
}

interface LeversToolsResult {
    readonly kind: ToolsResponseKind.Levers;
    readonly rows: readonly BankrollLeverRowSummary[];
    readonly runId: number;
}

interface NextRoundToolsResult {
    readonly kind: ToolsResponseKind.NextRound;
    readonly optionA: BankrollTimelineResult;
    readonly optionB: BankrollTimelineResult;
    readonly runId: number;
}

interface ProjectionToolsResult {
    readonly kind: ToolsResponseKind.Projection;
    readonly monthEnds: readonly ProjectionMonthEnd[];
    readonly result: BankrollTimelineResult;
    readonly runId: number;
}

interface SameEvToolsResult {
    readonly kind: ToolsResponseKind.SameEv;
    readonly results: readonly [SameEvOutcome, SameEvOutcome];
    readonly runId: number;
}

interface SpendPayoutCurveFigures {
    readonly attempts: number;
    readonly expectedNet: number;
    readonly expectedPayouts: number;
    readonly expectedSpend: number;
    readonly lossProbability: number;
    readonly lossProbabilityStandardError: null | number;
    readonly netP10: number;
    readonly netP90: number;
}

interface TakeProfitRowsToolsResult {
    readonly kind: ToolsResponseKind.TakeProfitRows;
    readonly rows: readonly TakeProfitRowSummary[];
    readonly runId: number;
}

interface ToolsWorkerFailure {
    readonly kind: ToolsResponseKind.Failed;
    readonly reason: string;
    readonly runId: number;
}

interface TwoStrategiesToolsResult {
    readonly kind: ToolsResponseKind.TwoStrategies;
    readonly results: readonly [BankrollTimelineResult, BankrollTimelineResult];
    readonly runId: number;
}

interface ValueChainToolsResult {
    readonly kind: ToolsResponseKind.ValueChain;
    readonly result: ValueChainResult;
    readonly runId: number;
}

const finiteNumberSchema = z.number();
const fractionSchema = z.number().min(0).max(1);
const nullableFiniteNumberSchema = finiteNumberSchema.nullable();
const positiveIntSchema = z.number().int().positive();
const positiveNumberSchema = finiteNumberSchema.positive();
const economicsReasonSchema = z.enum(EconomicsReason).nullable();

const bankrollBaseInputsSchema = z.object({
    commissionPerRoundTrip: finiteNumberSchema.nonnegative().optional(),
    dayStop: dayStopRuleSchema.optional(),
    fundedHorizonDays: z.number().int().nonnegative(),
    fundedRiskPerTrade: finiteNumberSchema.positive().optional(),
    fundedRrRatio: finiteNumberSchema.positive().optional(),
    fundedTradesPerDay: z.number().int().positive().optional(),
    idleDayProbability: fractionSchema.optional(),
    instrument: z.enum(InstrumentSymbol).optional(),
    maxEvalDays: z.number().int().positive(),
    minRetainedCushion: finiteNumberSchema.nonnegative().optional(),
    riskPerTrade: finiteNumberSchema.positive(),
    rrRatio: finiteNumberSchema.positive(),
    seed: z.number().int(),
    stopPoints: finiteNumberSchema.positive().optional(),
    tradesPerDay: z.number().int().positive(),
    trials: z.number().int().positive(),
    winrate: fractionSchema,
}) satisfies z.ZodType<BankrollBaseInputs>;

const bankrollPlanReferenceSchema = z.object({
    firmId: z.enum(FirmId),
    optIns: z.object({
        takesFundedReset: z.boolean(),
        takesOneTimeEarlyWithdrawal: z.boolean(),
    }),
    planSerial: z.string().min(1),
}) satisfies z.ZodType<BankrollPlanReference>;

const couponDiscountsSchema = z.object({
    activationPercent: percentSchema,
    bundlePercent: percentSchema.optional(),
    evalPercent: percentSchema,
    monthlySubscriptionPercent: percentSchema.optional(),
    resetPercent: percentSchema.optional(),
}) satisfies z.ZodType<CouponDiscounts>;

const bankrollPlanVariantInputsSchema = z.object({
    base: bankrollBaseInputsSchema,
    copyAccounts: positiveIntSchema.optional(),
    discounts: couponDiscountsSchema.optional(),
    evalDayPolicy: dayPolicySchema.optional(),
    liveTransferHazard: fractionSchema.optional(),
    plan: bankrollPlanReferenceSchema,
    policy: enginePolicySchema,
    rungSizing: z.enum(RungSizing).optional(),
}) satisfies z.ZodType<BankrollPlanVariantInputs>;

const labRunInputsSchema = z.object({
    activationDiscountPercent: finiteNumberSchema,
    commissionPerRoundTrip: finiteNumberSchema,
    discountPercent: finiteNumberSchema,
    fundedHorizonDays: finiteNumberSchema,
    idleDayProbability: fractionSchema.optional(),
    linkActivationDiscount: z.boolean(),
    liveTransferHazard: fractionSchema.optional(),
    maxEvalDays: finiteNumberSchema,
    minRetainedCushion: finiteNumberSchema.optional(),
    monthlySubscriptionDiscountPercent: finiteNumberSchema,
    payoutRequestSize: finiteNumberSchema.optional(),
    plan: bankrollPlanReferenceSchema,
    resetDiscountPercent: finiteNumberSchema,
    rungSizing: z.enum(RungSizing).optional(),
    seed: z.number().int(),
}) satisfies z.ZodType<LabRunInputs>;

const labScenarioInputsSchema = z.object({
    accounts: finiteNumberSchema,
    correlation: z.enum(CorrelationMode),
    dayStop: dayStopRuleSchema,
    groups: finiteNumberSchema,
    instrument: z.enum(InstrumentSymbol).nullable(),
    riskPerTrade: finiteNumberSchema,
    rrRatio: finiteNumberSchema,
    stopPoints: nullableFiniteNumberSchema,
    tradesPerDay: finiteNumberSchema,
    winrate: finiteNumberSchema,
}) satisfies z.ZodType<LabScenarioInputs>;

const bankrollPolicySchema = z.object({
    maxConcurrentAccounts: z.number().int().positive().nullable(),
    monthlyBudget: dollarsSchema.nullable(),
    payoutLagDays: z.number().int().nonnegative(),
    reinvestFraction: fractionSchema.transform(fraction),
    roundBudget: dollarsSchema.nullable(),
    startingBankroll: dollarsSchema,
}) satisfies z.ZodType<BankrollPolicy>;

const uncertainValueSchema = z.object({
    standardError: nullableFiniteNumberSchema,
    value: finiteNumberSchema,
}) satisfies z.ZodType<UncertainValue>;

const liveTransferAssumptionSchema = assumptionSchema.refine(
    (assumption: Assumption): assumption is LiveTransferHazardAssumption =>
        assumption.kind === AssumptionKind.LiveTransferHazard,
);

const cumulativePayoutTriggerAssumptionSchema = assumptionSchema.refine(
    (assumption: Assumption): assumption is CumulativePayoutTriggerAssumption =>
        assumption.kind === AssumptionKind.CumulativePayoutTriggerPriced,
);

const valueResultSchema = z.object({
    creditFree: uncertainValueSchema,
    creditInclusive: uncertainValueSchema,
    cumulativePayoutTrigger: cumulativePayoutTriggerAssumptionSchema.optional(),
    kind: z.literal(ValueResultKind.Value),
    liveTransfer: liveTransferAssumptionSchema.optional(),
    seed: z.number().int(),
    trials: positiveIntSchema,
}) satisfies z.ZodType<ValueResult>;

const valueNotModeledResultSchema = z.object({
    kind: z.literal(ValueResultKind.NotModeled),
    reason: z.enum(ValueUnavailableReason),
}) satisfies z.ZodType<ValueNotModeledResult>;

const valueOutcomeSchema = z.discriminatedUnion('kind', [
    valueResultSchema,
    valueNotModeledResultSchema,
]);

const valueChainStepSchema = z.object({
    assumptions: z.array(valueAssumptionSchema),
    kind: z.enum(ValueChainStepKind),
    value: valueResultSchema,
}) satisfies z.ZodType<ValueChainStep>;

const valueChainStepFailureSchema = z.object({
    kind: z.enum(ValueChainStepKind),
    reason: z.string(),
}) satisfies z.ZodType<ValueChainStepFailure>;

const valueChainResultSchema = z.object({
    accountValue: valueOutcomeSchema.nullable(),
    failedSteps: z.array(valueChainStepFailureSchema),
    steps: z.array(valueChainStepSchema),
}) satisfies z.ZodType<ValueChainResult>;

const copySplitSimulatedRowSchema = z.object({
    cycleNet: uncertainValueSchema,
    daysToPassP50: finiteNumberSchema.nonnegative(),
    kind: z.literal(CopySplitRowKind.Simulated),
    netPerFeeDollar: nullableFiniteNumberSchema,
    passRate: fractionSchema,
    placement: z
        .object({
            contracts: z.number().int().nonnegative(),
            placedRiskPerAccount: finiteNumberSchema.nonnegative(),
        })
        .nullable(),
    riskPerAccount: positiveNumberSchema,
    splitCount: positiveIntSchema,
    totalFees: finiteNumberSchema,
    totalMonthlyNet: uncertainValueSchema,
    trials: positiveIntSchema,
}) satisfies z.ZodType<CopySplitSimulatedRow>;

const copySplitRefusedRowSchema = z.object({
    kind: z.literal(CopySplitRowKind.Refused),
    reason: z.string(),
    riskPerAccount: positiveNumberSchema,
    splitCount: positiveIntSchema,
}) satisfies z.ZodType<CopySplitRefusedRow>;

const copySplitRowSchema = z.discriminatedUnion('kind', [
    copySplitSimulatedRowSchema,
    copySplitRefusedRowSchema,
]);

const copySplitFundedSizingSchema = z.object({
    parameters: rulebookSchema.shape.funded,
    source: z.enum(CopySplitFundedSource),
}) satisfies z.ZodType<CopySplitFundedSizing>;

const copySplitBasisSchema = z.object({
    evalStop: dayStopRuleSchema.nullable(),
    fundedHorizonDays: finiteNumberSchema,
    fundedRisk: finiteNumberSchema,
    fundedRr: finiteNumberSchema,
    fundedSource: z.enum(CopySplitFundedSource),
    fundedStop: dayStopRuleSchema,
    fundedTradesPerDay: finiteNumberSchema,
    isFundedRiskGiven: z.boolean(),
    isLifetimeCapUnchecked: z.boolean(),
    isSizedInContracts: z.boolean(),
    measuredRebuyLagDays: nullableFiniteNumberSchema,
    payoutRequest: nullableFiniteNumberSchema,
    retainedCushionRequest: nullableFiniteNumberSchema,
    rr: finiteNumberSchema,
    winrate: finiteNumberSchema,
}) satisfies z.ZodType<CopySplitBasis>;

const copySplitResultSchema = z.object({
    basis: copySplitBasisSchema,
    indistinguishableSplits: z.array(positiveIntSchema),
    isObjectiveNotApplicable: z.boolean(),
    objective: z.enum(SizingObjective),
    requestedObjective: z.enum(SizingObjective),
    rows: z.array(copySplitRowSchema),
    trialsPerSplit: positiveIntSchema,
}) satisfies z.ZodType<CopySplitResult>;

const atLeastProbabilitiesSchema = z.object({
    k1: finiteNumberSchema,
    kAll: finiteNumberSchema,
    kHalf: finiteNumberSchema,
});

const labResultFields = {
    accountsLiveTransferDistribution: z.array(finiteNumberSchema),
    accountsPassDistribution: z.array(finiteNumberSchema),
    expectedAccountsPass: finiteNumberSchema,
    expectedDaysToPass: finiteNumberSchema,
    expectedMaxLossStreak: finiteNumberSchema,
    expectedMonthlyNet: finiteNumberSchema,
    expectedMonthlyRealizedNet: finiteNumberSchema,
    expectedNet: finiteNumberSchema,
    lifetimeCapPoolingGap: z.number().nullable(),
    liveTransferContinuation: z.enum(LiveTransferContinuationKind),
    liveTransferProbability: finiteNumberSchema,
    meanTradesPerDay: finiteNumberSchema,
    noTransferMonthlyNet: nullableFiniteNumberSchema,
    pAtLeast: atLeastProbabilitiesSchema,
    pAtLeastFundedSurvival: atLeastProbabilitiesSchema,
    perAccountFundedSurvival: finiteNumberSchema,
    perAccountPass: finiteNumberSchema,
    pHitDDLimit: finiteNumberSchema,
    trials: positiveIntSchema,
};

const labScenarioResultSchema = z.union([
    z.object({
        ...labResultFields,
        theoreticalPassProb: fractionSchema.transform(fraction),
        theoreticalPassReason: z.undefined(),
    }),
    z.object({
        ...labResultFields,
        theoreticalPassProb: z.undefined(),
        theoreticalPassReason: z.enum(EconomicsReason),
    }),
]) satisfies z.ZodType<LabScenarioResult>;

const MAX_SPEND_PAYOUT_BUDGETS = 10;
const MAX_COPY_SPLIT_ACCOUNTS = 20;
const MAX_COPY_SPLITS = 12;

const copySplitCountsSchema = z
    .array(z.number().int().min(1).max(MAX_COPY_SPLIT_ACCOUNTS))
    .min(1)
    .max(MAX_COPY_SPLITS);

const fundedValueSampleRangeSchema = z.object({
    lower: finiteNumberSchema,
    sampleSize: positiveIntSchema,
    upper: finiteNumberSchema,
}) satisfies z.ZodType<FundedValueSampleRange>;

const fundedValueEstimateResultSchema = z.object({
    cumulativePayoutTrigger: cumulativePayoutTriggerAssumptionSchema.optional(),
    dollarSampleRange: fundedValueSampleRangeSchema.nullable(),
    fundedValue: uncertainValueSchema,
    liveTransfer: liveTransferAssumptionSchema.optional(),
    meanPayoutsPerAccount: uncertainValueSchema,
    payoutCountDistribution: z.array(fractionSchema),
    probabilityZeroPayouts: uncertainValueSchema,
    sampleRange: fundedValueSampleRangeSchema.nullable(),
    seed: z.number().int(),
    trials: positiveIntSchema,
}) satisfies z.ZodType<FundedValueEstimateResult>;

const toolsRequestSchema = z.discriminatedUnion('kind', [
    z.object({
        kind: z.literal(ToolsRequestKind.AttemptOutcomes),
        runId: z.number().int(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        attempts: z.number().int().positive(),
        kind: z.literal(ToolsRequestKind.Batch),
        runId: z.number().int(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        funded: copySplitFundedSizingSchema,
        kind: z.literal(ToolsRequestKind.CopySplit),
        objective: z.enum(SizingObjective),
        runId: z.number().int(),
        splits: copySplitCountsSchema,
        totalRisk: positiveNumberSchema,
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        attempts: z.number().int().positive(),
        costPerAttempt: finiteNumberSchema.nonnegative(),
        kind: z.literal(ToolsRequestKind.DistributionBatch),
        netValues: z.array(finiteNumberSchema),
        runId: z.number().int(),
        seed: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsRequestKind.FundedValueEstimate),
        plan: bankrollPlanReferenceSchema,
        runId: z.number().int(),
        sampleSize: positiveIntSchema.nullable(),
        spec: documentedPolicySpecSchema,
    }),
    z.object({
        kind: z.literal(ToolsRequestKind.Lab),
        run: labRunInputsSchema,
        runId: z.number().int(),
        scenario: labScenarioInputsSchema,
    }),
    z.object({
        bankroll: finiteNumberSchema.positive(),
        kind: z.literal(ToolsRequestKind.Levers),
        requestSizes: z.array(positiveNumberSchema).nullable(),
        risks: z.array(positiveNumberSchema).nullable(),
        runId: z.number().int(),
        tradesPerDay: z.array(positiveIntSchema).nullable(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        dayBudget: z.number().int().positive(),
        kind: z.literal(ToolsRequestKind.NextRound),
        optionA: bankrollPolicySchema,
        optionB: bankrollPolicySchema,
        runId: z.number().int(),
        trials: z.number().int().positive(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        bankroll: bankrollPolicySchema,
        dayBudget: z.number().int().positive(),
        kind: z.literal(ToolsRequestKind.Projection),
        runId: z.number().int(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        bankroll: finiteNumberSchema.positive(),
        kind: z.literal(ToolsRequestKind.SameEv),
        runId: z.number().int(),
        variants: z.tuple([
            bankrollPlanVariantInputsSchema,
            bankrollPlanVariantInputsSchema,
        ]),
    }),
    z.object({
        budgets: z
            .array(positiveNumberSchema)
            .min(1)
            .max(MAX_SPEND_PAYOUT_BUDGETS),
        kind: z.literal(ToolsRequestKind.SpendPayoutCurve),
        runId: z.number().int(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        anchorRrRatio: positiveNumberSchema,
        kind: z.literal(ToolsRequestKind.TakeProfitRows),
        rrCandidates: z.array(positiveNumberSchema).min(1).max(20),
        runId: z.number().int(),
        variant: bankrollPlanVariantInputsSchema,
    }),
    z.object({
        bankroll: bankrollPolicySchema,
        dayBudget: z.number().int().positive(),
        kind: z.literal(ToolsRequestKind.TwoStrategies),
        runId: z.number().int(),
        variants: z.tuple([
            bankrollPlanVariantInputsSchema,
            bankrollPlanVariantInputsSchema,
        ]),
    }),
    z.object({
        kind: z.literal(ToolsRequestKind.ValueChain),
        plan: bankrollPlanReferenceSchema,
        runId: z.number().int(),
        spec: documentedPolicySpecSchema,
    }),
]) satisfies z.ZodType<ToolsWorkerRequest>;

const waitingLimitSchema = z.discriminatedUnion('kind', [
    z.object({
        kind: z.enum([WaitingLimitKind.Activation, WaitingLimitKind.Idle]),
        sessions: positiveIntSchema,
    }),
    z.object({
        days: positiveIntSchema,
        kind: z.literal(WaitingLimitKind.AtLeast),
        sessions: positiveIntSchema,
    }),
    z.object({ kind: z.literal(WaitingLimitKind.Kept) }),
]) satisfies z.ZodType<WaitingLimit>;

const purchaseOutlookSchema = z.discriminatedUnion('kind', [
    z.object({
        budget: positiveNumberSchema.transform(dollars),
        kind: z.literal(PurchaseOutlookKind.AtRisk),
        needed: positiveNumberSchema.transform(dollars),
        windowDays: positiveIntSchema,
    }),
    z.object({ kind: z.literal(PurchaseOutlookKind.Covered) }),
    z.object({
        available: finiteNumberSchema.nonnegative().transform(dollars),
        cost: z.enum(PurchaseCostKind),
        kind: z.literal(PurchaseOutlookKind.Nothing),
        limit: z.enum(PurchaseLimitKind),
        needed: positiveNumberSchema.transform(dollars),
    }),
]) satisfies z.ZodType<PurchaseOutlook>;

const phaseAssumptionsSchema = z.object({
    rewardRisk: positiveNumberSchema,
    risks: z.array(finiteNumberSchema).nullable(),
    tradesPerDay: z.number().int().nonnegative(),
}) satisfies z.ZodType<PhaseAssumptions>;

const projectionAssumptionsSchema = z.object({
    evaluation: phaseAssumptionsSchema.nullable(),
    funded: phaseAssumptionsSchema,
    horizonDays: positiveIntSchema,
    winrate: fractionSchema.nullable(),
}) satisfies z.ZodType<ProjectionAssumptions>;

const bankrollTimelineResultSchema = z.object({
    assumptions: projectionAssumptionsSchema,
    buyingPolicy: z.object({
        accountLimit: positiveIntSchema,
        isDefaultLimit: z.boolean(),
        liveTransferHazard: fractionSchema.transform(fraction).nullable(),
        purchase: purchaseOutlookSchema,
        waitingLimit: waitingLimitSchema.nullable(),
    }),
    cardsBoughtP50: finiteNumberSchema,
    cashP10: z.array(finiteNumberSchema),
    cashP50: z.array(finiteNumberSchema),
    cashP90: z.array(finiteNumberSchema),
    cumulativeSpendP10: z.array(finiteNumberSchema),
    cumulativeSpendP50: z.array(finiteNumberSchema),
    cumulativeSpendP90: z.array(finiteNumberSchema),
    days: z.array(z.number().int().nonnegative()),
    finalNetP50: finiteNumberSchema,
    measuredCycleDays: nullableFiniteNumberSchema,
    pathRuin: fractionSchema.transform(fraction),
    payoutP10: z.array(finiteNumberSchema),
    payoutP50: z.array(finiteNumberSchema),
    payoutP90: z.array(finiteNumberSchema),
    pFinalNetNegative: fractionSchema.transform(fraction),
    trials: positiveIntSchema,
    withdrawnP10: z.array(finiteNumberSchema),
    withdrawnP50: z.array(finiteNumberSchema),
    withdrawnP90: z.array(finiteNumberSchema),
}) satisfies z.ZodType<BankrollTimelineResult>;

const projectionMonthEndSchema = z.object({
    cashP10: finiteNumberSchema,
    cashP50: finiteNumberSchema,
    cashP90: finiteNumberSchema,
    day: z.number().int().nonnegative(),
    month: positiveIntSchema,
    payoutsP50: finiteNumberSchema,
    spendP50: finiteNumberSchema,
}) satisfies z.ZodType<ProjectionMonthEnd>;

const spendPayoutCurveFiguresSchema = z.object({
    attempts: positiveIntSchema,
    expectedNet: finiteNumberSchema,
    expectedPayouts: finiteNumberSchema,
    expectedSpend: finiteNumberSchema,
    lossProbability: fractionSchema,
    lossProbabilityStandardError: nullableFiniteNumberSchema,
    netP10: finiteNumberSchema,
    netP90: finiteNumberSchema,
}) satisfies z.ZodType<SpendPayoutCurveFigures>;

const spendPayoutCurveRowSchema = z.object({
    budget: positiveNumberSchema,
    figures: spendPayoutCurveFiguresSchema.nullable(),
    reason: economicsReasonSchema,
}) satisfies z.ZodType<SpendPayoutCurveRow>;

const leverRowSummarySchema = z.object({
    deltaAttemptPaysProbability: finiteNumberSchema.optional(),
    deltaEvPerAttempt: finiteNumberSchema,
    deltaLossProbability: nullableFiniteNumberSchema,
    deltaMonthlyNet: finiteNumberSchema,
    deltaPassProbability: finiteNumberSchema,
    evPerAttempt: finiteNumberSchema,
    kind: z.enum(BankrollLeverKind),
    label: z.enum(BankrollLeverLabel).nullable(),
    lossRisk: nullableFiniteNumberSchema,
    monthlyNet: finiteNumberSchema,
    passProbability: fractionSchema,
    value: nullableFiniteNumberSchema,
}) satisfies z.ZodType<BankrollLeverRowSummary>;

const takeProfitRowSummarySchema = z.object({
    attemptPassProbability: fractionSchema,
    daysToPassP50: finiteNumberSchema.nonnegative(),
    expectedMonthlyNet: finiteNumberSchema,
    expectedNet: finiteNumberSchema,
    label: z.string(),
    rrRatio: positiveNumberSchema,
    trials: positiveIntSchema,
    winrate: fractionSchema,
}) satisfies z.ZodType<TakeProfitRowSummary>;

const sameEvOutcomeSchema = z.object({
    evPerAttempt: finiteNumberSchema,
    evPerAttemptStandardError: nullableFiniteNumberSchema,
    lossRisk: z.union([fractionSchema, z.null()]),
    noPayoutProbability: nullableFiniteNumberSchema,
    noPayoutTrials: z.union([positiveIntSchema, z.null()]),
}) satisfies z.ZodType<SameEvOutcome>;

const chanceEstimateSchema = z.object({
    standardError: finiteNumberSchema.nonnegative(),
    value: fractionSchema,
});

const attemptOutcomesSchema = z.object({
    attemptPaysProbability: fractionSchema,
    costPerAttempt: finiteNumberSchema.nonnegative(),
    estimates: z.object({ attemptPaysProbability: chanceEstimateSchema }),
    netValues: z.array(finiteNumberSchema),
}) satisfies z.ZodType<BankrollAttemptOutcomes>;

const toolsResultSchema = z.discriminatedUnion('kind', [
    z.object({
        kind: z.literal(ToolsResponseKind.AttemptOutcomes),
        outcomes: attemptOutcomesSchema,
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.Batch),
        result: z.object({
            crossCheckLossProbability: nullableFiniteNumberSchema,
            fundedValueToAttemptCostRatio: nullableFiniteNumberSchema,
            lossProbability: nullableFiniteNumberSchema,
            lossProbabilityReason: economicsReasonSchema,
            lossProbabilityStandardError: nullableFiniteNumberSchema,
            meanNet: nullableFiniteNumberSchema,
        }),
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.CopySplit),
        result: copySplitResultSchema,
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.Failed),
        reason: z.string(),
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.FundedValueEstimate),
        result: fundedValueEstimateResultSchema,
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.Lab),
        result: labScenarioResultSchema,
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.Levers),
        rows: z.array(leverRowSummarySchema),
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.NextRound),
        optionA: bankrollTimelineResultSchema,
        optionB: bankrollTimelineResultSchema,
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.Projection),
        monthEnds: z.array(projectionMonthEndSchema),
        result: bankrollTimelineResultSchema,
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.SameEv),
        results: z.tuple([sameEvOutcomeSchema, sameEvOutcomeSchema]),
        runId: z.number().int(),
    }),
    z.object({
        attemptCost: finiteNumberSchema.nonnegative(),
        kind: z.literal(ToolsResponseKind.SpendPayoutCurve),
        rows: z.array(spendPayoutCurveRowSchema),
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.TakeProfitRows),
        rows: z.array(takeProfitRowSummarySchema),
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.TwoStrategies),
        results: z.tuple([
            bankrollTimelineResultSchema,
            bankrollTimelineResultSchema,
        ]),
        runId: z.number().int(),
    }),
    z.object({
        kind: z.literal(ToolsResponseKind.ValueChain),
        result: valueChainResultSchema,
        runId: z.number().int(),
    }),
]) satisfies z.ZodType<ToolsWorkerResult>;

export function parseToolsRequest(value: unknown): ToolsWorkerRequest {
    return toolsRequestSchema.parse(value);
}

export function parseToolsResult(value: unknown): ToolsWorkerResult {
    return toolsResultSchema.parse(value);
}

export function runIdOf(value: unknown): null | number {
    return typeof value === 'object' &&
        value !== null &&
        'runId' in value &&
        typeof value.runId === 'number'
        ? value.runId
        : null;
}
