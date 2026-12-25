import { toCouponDiscounts } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/couponDiscounts';
import { riskPercentToDollars } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/riskConversion';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import { SizingMode } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import {
    type AttemptOutcomesToolsRequest,
    type BankrollAttemptOutcomes,
    type BankrollPlanReference,
    type BankrollPlanVariantInputs,
    type BatchToolsRequest,
    type BatchToolsSummary,
    type DistributionBatchToolsRequest,
    type LeversToolsRequest,
    type ProjectionToolsRequest,
    type SameEvToolsRequest,
    type SpendPayoutCurveToolsRequest,
    ToolsRequestKind,
    type TwoStrategiesToolsRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import {
    CENTS_PER_DOLLAR,
    dollars,
    type Dollars,
    findFirm,
    fraction,
    type Fraction0to1,
    type Plan,
    type PlanOptIns,
    points,
    serializePlanId,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import {
    buildEnginePolicy,
    type EnginePolicy,
    enginePolicySchema,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import { documentedLiveTransferHazard } from '~/lib/prop-calculator/advisor/policy';
import {
    bankrollAttempts,
    bankrollLossRiskSummary,
    type BankrollMinimumBudget,
    bankrollNoPayout,
    compareCycles,
    type EconomicsEstimate,
    type EconomicsReason,
    independentBatches,
    type Quantity,
} from '~/lib/prop-calculator/economics';
import {
    type BankrollPolicy,
    type BankrollTimelineResult,
} from '~/lib/prop-calculator/portfolioTimeline';
import { mean } from '~/lib/prop-calculator/stats';

import { SHARED_FIELDS } from './bankrollFields';
import { type BankrollFields } from './useBankrollFields';

export enum BankrollSetupStatus {
    NoPositiveEdge = 'no-positive-edge',
    Priced = 'priced',
}

export interface BankrollBudgetPricing {
    readonly attempts: null | number;
    readonly batchNetNegativeProbability: null | number;
    readonly batchNetNegativeReason: EconomicsReason | null;
    readonly batchNetNegativeStandardError: null | number;
    readonly noPayoutProbability: null | number;
    readonly noPayoutTrials: null | number;
}

export type BankrollCalculatorInputs = Pick<
    CalculatorState,
    | 'activationDiscountPercent'
    | 'commissionPerRoundTrip'
    | 'copyAccounts'
    | 'dayStop'
    | 'evalDayPolicy'
    | 'evalDiscountPercent'
    | 'fundedHorizonDays'
    | 'idleDayProbability'
    | 'instrument'
    | 'linkActivationDiscount'
    | 'liveTransferHazard'
    | 'maxEvalDays'
    | 'monthlySubscriptionDiscountPercent'
    | 'payoutRequestSize'
    | 'plan'
    | 'resetDiscountPercent'
    | 'retainedCushion'
    | 'riskDollars'
    | 'riskPercent'
    | 'rrRatio'
    | 'rungSizing'
    | 'seed'
    | 'sizingMode'
    | 'stopPoints'
    | 'takesFundedReset'
    | 'takesOneTimeEarlyWithdrawal'
    | 'tradesPerDay'
    | 'trials'
    | 'winrate'
>;

export interface BankrollCycleFigure extends BankrollCycleInput {
    readonly quantity: Quantity<Dollars>;
}

export interface BankrollCycleInput {
    readonly cycleDays: number;
    readonly multiple: number;
}

export interface BankrollLeverCandidates {
    readonly requestSizes: null | readonly number[];
    readonly risks: null | readonly number[];
    readonly tradesPerDay: null | readonly number[];
}

export interface BankrollProjectionFields {
    readonly capacity: null | number;
    readonly horizonDays: number;
    readonly monthlyBudget: Dollars | null;
    readonly payoutLagDays: number;
    readonly reinvestFraction: Fraction0to1;
    readonly roundBudget: Dollars | null;
    readonly start: Dollars;
}

export interface BankrollProjectionSummary {
    readonly cardsBoughtMedian: number;
    readonly finalCashP10: number;
    readonly finalCashP50: number;
    readonly finalCashP90: number;
    readonly measuredCycleDays: null | number;
    readonly multiple: null | number;
    readonly pathRuin: number;
    readonly pFinalNetNegative: number;
    readonly trials: number;
}

export interface BankrollSetupSummary {
    readonly attemptCost: Dollars;
    readonly attemptPaysProbability: EconomicsEstimate<Fraction0to1>;
    readonly minimumBudget: Quantity<BankrollMinimumBudget>;
    readonly status: BankrollSetupStatus;
    readonly trials: number;
}

export function bankrollAttemptOutcomesRequest(
    variant: BankrollPlanVariantInputs,
    runId: number,
): AttemptOutcomesToolsRequest {
    return { kind: ToolsRequestKind.AttemptOutcomes, runId, variant };
}

export function bankrollBudgetPricing(
    out: BankrollAttemptOutcomes,
    budget: Dollars,
    batch: BatchToolsSummary | null,
): BankrollBudgetPricing {
    const attempts = bankrollAttempts(out, budget);
    if (attempts === null || attempts < 1) {
        return {
            attempts,
            batchNetNegativeProbability: null,
            batchNetNegativeReason: null,
            batchNetNegativeStandardError: null,
            noPayoutProbability: null,
            noPayoutTrials: null,
        };
    }
    return {
        attempts,
        batchNetNegativeProbability: batch?.lossProbability ?? null,
        batchNetNegativeReason: batch?.lossProbabilityReason ?? null,
        batchNetNegativeStandardError:
            batch?.lossProbabilityStandardError ?? null,
        noPayoutProbability: bankrollNoPayout(out, attempts),
        noPayoutTrials: independentBatches(out.netValues.length, attempts),
    };
}

export function bankrollCycleDescription(
    { format, t }: ToolPagesText,
    cycle: BankrollCycleInput,
): string {
    return t('bankroll.cycle.description', {
        days: String(cycle.cycleDays),
        multiple: format.exact(cycle.multiple),
    });
}

export function bankrollCycleFigures(
    start: Dollars,
    horizonDays: number,
    cycles: readonly BankrollCycleInput[],
): readonly BankrollCycleFigure[] {
    const quantities = compareCycles(start, cycles, horizonDays);
    return cycles.flatMap((cycle, index) => {
        const quantity = quantities[index];
        return quantity === undefined ? [] : { ...cycle, quantity };
    });
}

export function bankrollCycleInput(
    multiple: null | number,
    cycleDays: null | number,
): BankrollCycleInput | null {
    return multiple === null || cycleDays === null
        ? null
        : { cycleDays, multiple };
}

export function bankrollDistributionBatchRequest(
    out: BankrollAttemptOutcomes,
    budget: Dollars,
    seed: number,
    runId: number,
): DistributionBatchToolsRequest | null {
    const attempts = bankrollAttempts(out, budget);
    return attempts === null || attempts < 1
        ? null
        : {
              attempts,
              costPerAttempt: out.costPerAttempt,
              kind: ToolsRequestKind.DistributionBatch,
              netValues: out.netValues,
              runId,
              seed,
          };
}

export function bankrollExplicitBatchRequest(
    variant: BankrollPlanVariantInputs,
    attempts: number,
    runId: number,
): BatchToolsRequest {
    return { attempts, kind: ToolsRequestKind.Batch, runId, variant };
}

export function bankrollLeversRequest(
    variant: BankrollPlanVariantInputs,
    bankroll: Dollars,
    candidates: BankrollLeverCandidates,
    runId: number,
): LeversToolsRequest {
    return {
        bankroll,
        kind: ToolsRequestKind.Levers,
        requestSizes: candidates.requestSizes,
        risks: candidates.risks,
        runId,
        tradesPerDay: candidates.tradesPerDay,
        variant,
    };
}

export function bankrollMinimumBudgetForThreshold(
    out: BankrollAttemptOutcomes,
    lossThreshold: Fraction0to1 | null,
): Quantity<BankrollMinimumBudget> {
    return bankrollLossRiskSummary(
        out.netValues,
        out.costPerAttempt,
        lossThreshold,
    ).minimumBudget;
}

export function bankrollProjectionFields({
    hasRefused,
    values,
}: Pick<
    BankrollFields,
    'hasRefused' | 'values'
>): BankrollProjectionFields | null {
    const {
        bankroll,
        capacity,
        horizonDays,
        monthlyBudget,
        payoutLagDays,
        reinvestFraction,
        roundBudget,
    } = values;
    return bankroll === null ||
        horizonDays === null ||
        hasRefused(SHARED_FIELDS)
        ? null
        : {
              capacity,
              horizonDays,
              monthlyBudget,
              payoutLagDays: payoutLagDays ?? 0,
              reinvestFraction: reinvestFraction ?? fraction(0),
              roundBudget,
              start: bankroll,
          };
}

export function bankrollProjectionRequest(
    variant: BankrollPlanVariantInputs,
    fields: BankrollProjectionFields,
    runId: number,
): ProjectionToolsRequest {
    return {
        bankroll: bankrollPolicyFromProjectionFields(fields),
        dayBudget: fields.horizonDays,
        kind: ToolsRequestKind.Projection,
        runId,
        variant,
    };
}

export function bankrollProjectionSummary(
    result: BankrollTimelineResult,
): BankrollProjectionSummary {
    const lastIndex = result.days.length - 1;
    const startCash = result.cashP50[0] ?? 0;
    const endCash = result.cashP50[lastIndex] ?? 0;
    return {
        cardsBoughtMedian: result.cardsBoughtP50,
        finalCashP10: result.cashP10[lastIndex] ?? 0,
        finalCashP50: endCash,
        finalCashP90: result.cashP90[lastIndex] ?? 0,
        measuredCycleDays: result.measuredCycleDays,
        multiple: startCash > 0 ? endCash / startCash : null,
        pathRuin: result.pathRuin,
        pFinalNetNegative: result.pFinalNetNegative,
        trials: result.trials,
    };
}

export function bankrollSameEvRequest(
    variants: readonly [BankrollPlanVariantInputs, BankrollPlanVariantInputs],
    bankroll: Dollars,
    runId: number,
): SameEvToolsRequest {
    return { bankroll, kind: ToolsRequestKind.SameEv, runId, variants };
}

export function bankrollSetupSummary(
    out: BankrollAttemptOutcomes,
    lossThreshold: Fraction0to1 | null,
): BankrollSetupSummary {
    const status =
        mean(out.netValues) > 0
            ? BankrollSetupStatus.Priced
            : BankrollSetupStatus.NoPositiveEdge;
    return {
        attemptCost: dollars(out.costPerAttempt),
        attemptPaysProbability: {
            standardError: out.estimates.attemptPaysProbability.standardError,
            value: fraction(out.attemptPaysProbability),
        },
        minimumBudget: bankrollMinimumBudgetForThreshold(out, lossThreshold),
        status,
        trials: out.netValues.length,
    };
}

export function bankrollSpendPayoutCurveRequest(
    variant: BankrollPlanVariantInputs,
    budgets: readonly number[],
    runId: number,
): SpendPayoutCurveToolsRequest {
    return {
        budgets,
        kind: ToolsRequestKind.SpendPayoutCurve,
        runId,
        variant,
    };
}

export function bankrollTwoStrategiesRequest(
    variants: readonly [BankrollPlanVariantInputs, BankrollPlanVariantInputs],
    fields: BankrollProjectionFields,
    runId: number,
): TwoStrategiesToolsRequest {
    return {
        bankroll: bankrollPolicyFromProjectionFields(fields),
        dayBudget: fields.horizonDays,
        kind: ToolsRequestKind.TwoStrategies,
        runId,
        variants,
    };
}

export function bankrollTwoStrategiesSummary(
    results: readonly [BankrollTimelineResult, BankrollTimelineResult],
): readonly [BankrollProjectionSummary, BankrollProjectionSummary] {
    return [
        bankrollProjectionSummary(results[0]),
        bankrollProjectionSummary(results[1]),
    ];
}

export function bankrollVariantFor(
    inputs: BankrollCalculatorInputs,
    rulebook: RulebookParameters,
): BankrollPlanVariantInputs {
    const plan = withPlanOptIns(inputs.plan, {
        takesFundedReset: inputs.takesFundedReset,
        takesOneTimeEarlyWithdrawal: inputs.takesOneTimeEarlyWithdrawal,
    });
    const { policy: builtPolicy } = buildEnginePolicy({
        accountPolicy: findFirm(plan.id.firm)?.accountPolicy,
        fundedHorizonDays: inputs.fundedHorizonDays,
        measuredRebuyLag: null,
        plan,
        positionSizing:
            inputs.instrument === null || inputs.stopPoints === null
                ? null
                : {
                      instrument: inputs.instrument,
                      stopPoints: points(inputs.stopPoints),
                  },
        rulebook,
    });
    const effectivePayoutRequestSize =
        inputs.payoutRequestSize ??
        rulebook.payout.requestCents / CENTS_PER_DOLLAR;
    const policy: EnginePolicy = enginePolicySchema.parse({
        ...builtPolicy,
        payoutRequestOverride: effectivePayoutRequestSize,
        retainedCushionRequest:
            inputs.retainedCushion ?? builtPolicy.retainedCushionRequest,
    });
    const riskPerTrade =
        inputs.sizingMode === SizingMode.Dollar
            ? inputs.riskDollars
            : riskPercentToDollars(inputs.riskPercent, plan.accountSize);
    return {
        base: {
            commissionPerRoundTrip: inputs.commissionPerRoundTrip,
            dayStop: inputs.dayStop,
            fundedHorizonDays: inputs.fundedHorizonDays,
            idleDayProbability: inputs.idleDayProbability,
            instrument: inputs.instrument ?? undefined,
            maxEvalDays: inputs.maxEvalDays,
            riskPerTrade,
            rrRatio: inputs.rrRatio,
            seed: inputs.seed,
            stopPoints: inputs.stopPoints ?? undefined,
            tradesPerDay: inputs.tradesPerDay,
            trials: inputs.trials,
            winrate: inputs.winrate,
        },
        copyAccounts: inputs.copyAccounts,
        discounts: toCouponDiscounts(inputs),
        evalDayPolicy: inputs.evalDayPolicy ?? undefined,
        liveTransferHazard:
            inputs.liveTransferHazard > 0
                ? inputs.liveTransferHazard
                : documentedLiveTransferHazard(rulebook, plan.id.firm),
        plan: planReferenceOf(plan),
        policy,
        rungSizing: inputs.rungSizing,
    };
}

export function bankrollVariantWithFundedRisk(
    variant: BankrollPlanVariantInputs,
    fundedRiskPerTrade: number,
): BankrollPlanVariantInputs {
    return { ...variant, base: { ...variant.base, fundedRiskPerTrade } };
}

export function bankrollVariantWithRisk(
    variant: BankrollPlanVariantInputs,
    riskPerTrade: number,
): BankrollPlanVariantInputs {
    return { ...variant, base: { ...variant.base, riskPerTrade } };
}

export function planReferenceOf(
    plan: Plan,
    optIns?: PlanOptIns,
): BankrollPlanReference {
    return {
        firmId: plan.id.firm,
        optIns: optIns ?? {
            takesFundedReset: plan.takesFundedReset,
            takesOneTimeEarlyWithdrawal: plan.takesOneTimeEarlyWithdrawal,
        },
        planSerial: serializePlanId(plan.id),
    };
}

function bankrollPolicyFromProjectionFields(
    fields: BankrollProjectionFields,
): BankrollPolicy {
    return {
        maxConcurrentAccounts: fields.capacity,
        monthlyBudget: fields.monthlyBudget,
        payoutLagDays: fields.payoutLagDays,
        reinvestFraction: fields.reinvestFraction,
        roundBudget: fields.roundBudget,
        startingBankroll: fields.start,
    };
}
