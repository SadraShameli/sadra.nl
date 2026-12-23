import { z } from 'zod';

import { planReferenceOf } from '~/app/[locale]/(app)/prop-calculator/_components/bankroll/bankrollModel';
import {
    rulebookOwnerText,
    type RulebookSource,
} from '~/app/[locale]/(app)/prop-calculator/_components/bankroll/rulebookSource';
import { CALCULATOR_FIELD_LABELS } from '~/app/[locale]/(app)/prop-calculator/_components/calculatorFieldLabels';
import { type CalculatorState } from '~/app/[locale]/(app)/prop-calculator/_components/types';
import {
    ToolsWorkerPhase,
    type ToolsWorkerState,
} from '~/app/[locale]/(app)/prop-calculator/_components/useToolsWorker';
import {
    type BankrollPlanReference,
    type FundedValueEstimateToolsRequest,
    ToolsRequestKind,
    type ValueChainToolsRequest,
} from '~/app/[locale]/(app)/prop-calculator/_workers/toolsWorkerMessages';
import { formatPercent, formatWholeOrCentsCurrency } from '~/lib/format';
import {
    CENTS_PER_DOLLAR,
    findFirm,
    points,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import {
    buildEnginePolicy,
    type CumulativePayoutTriggerAssumption,
    type DocumentedPolicySpec,
    type EnginePolicy,
    enginePolicySchema,
    type LiveTransferHazardAssumption,
    type RulebookParameters,
} from '~/lib/prop-calculator/advisor';
import {
    CreditBasis,
    type FundedValueSampleRange,
    VALUE_CHAIN_STEP_ORDER,
    type ValueAssumption,
    type ValueChainResult,
    type ValueChainStepKind,
    valueGap,
} from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

export enum ValueCardsInputKind {
    Ready = 'ready',
    Refused = 'refused',
}

export type ValueBasisInputs = Pick<
    CalculatorState,
    'rrRatio' | 'tradesPerDay' | 'winrate'
>;

export type ValueCardsCalculatorInputs = Pick<
    CalculatorState,
    | 'fundedHorizonDays'
    | 'instrument'
    | 'maxEvalDays'
    | 'payoutRequestSize'
    | 'plan'
    | 'retainedCushion'
    | 'seed'
    | 'stopPoints'
    | 'takesFundedReset'
    | 'takesOneTimeEarlyWithdrawal'
    | 'trials'
>;

export type ValueCardsInput =
    | {
          readonly cards: ValueCardsSpec;
          readonly kind: ValueCardsInputKind.Ready;
      }
    | { readonly kind: ValueCardsInputKind.Refused; readonly reason: string };

export interface ValueCardsSpec {
    readonly plan: BankrollPlanReference;
    readonly spec: DocumentedPolicySpec;
}

export interface ValueChainCardFailure {
    readonly kind: ValueChainStepKind;
    readonly text: string;
}

export interface ValueChainCardStep {
    readonly assumptions: readonly ValueAssumption[];
    readonly creditFree: UncertainValue;
    readonly creditInclusive: UncertainValue;
    readonly cumulativePayoutTrigger:
        CumulativePayoutTriggerAssumption | undefined;
    readonly gapFromPrevious: null | UncertainValue;
    readonly kind: ValueChainStepKind;
    readonly liveTransfer: LiveTransferHazardAssumption | undefined;
}

const positiveIntSchema = z.coerce.number().int().positive();

const TOO_FEW_FUNDED_TRIALS_TEXT = 'too few funded trials for a standard error';

const COMPUTATION_CANCELLED_TEXT = 'Computation cancelled.';

const UNLABELLED_FIELD_TEXT = 'Engine policy';

export function calculatorFieldLabelOf(path: readonly PropertyKey[]): string {
    const [key] = path;
    if (key === undefined) return UNLABELLED_FIELD_TEXT;
    const labelled = Object.entries(CALCULATOR_FIELD_LABELS).find(
        ([field]) => field === key,
    );
    return labelled?.[1] ?? path.map(String).join('.');
}

export function dollarRangeText(
    range: FundedValueSampleRange | null | undefined,
): null | string {
    return range === null || range === undefined
        ? null
        : `${formatWholeOrCentsCurrency(range.lower)} to ${formatWholeOrCentsCurrency(range.upper)}`;
}

export function fundedValueEstimateToolsRequest(
    cards: ValueCardsSpec,
    sampleSize: null | number,
    runId: number,
): FundedValueEstimateToolsRequest {
    return {
        kind: ToolsRequestKind.FundedValueEstimate,
        plan: cards.plan,
        runId,
        sampleSize,
        spec: cards.spec,
    };
}

export function fundedValueSampleSize(sizes: {
    readonly entered: null | number;
    readonly rulebookThreshold: null | number;
}): null | number {
    return sizes.entered ?? sizes.rulebookThreshold;
}

export function isInvalidSampleSizeField(raw: string): boolean {
    return raw.trim() !== '' && parseFundedValueSampleSizeField(raw) === null;
}

export function parseFundedValueSampleSizeField(raw: string): null | number {
    const parsed = positiveIntSchema.safeParse(raw);
    return parsed.success ? parsed.data : null;
}

export function sampleRangeCaption(
    engineText: EngineText,
    range: FundedValueSampleRange | null | undefined,
): string {
    return range === null || range === undefined
        ? TOO_FEW_FUNDED_TRIALS_TEXT
        : `${engineText.t('advisor.value.sampleRange')}, n = ${String(range.sampleSize)}`;
}

export function sampleRangeText(
    range: FundedValueSampleRange | null,
): null | string {
    return range === null
        ? null
        : `${range.lower.toFixed(2)} to ${range.upper.toFixed(2)}`;
}

export function signedCurrencyText(amount: number): string {
    return `${amount >= 0 ? '+' : ''}${formatWholeOrCentsCurrency(amount)}`;
}

export function toolsWorkerCancelledText(
    state: ToolsWorkerState,
): null | string {
    return state.phase === ToolsWorkerPhase.Cancelled
        ? COMPUTATION_CANCELLED_TEXT
        : null;
}

export function toolsWorkerFailureReason(
    state: ToolsWorkerState,
): null | string {
    return state.phase === ToolsWorkerPhase.Failed ? state.reason : null;
}

export function uncertainCountText(value: UncertainValue): string {
    return value.standardError === null
        ? value.value.toFixed(2)
        : `${value.value.toFixed(2)} ± ${value.standardError.toFixed(2)}`;
}

export function uncertainCurrencyText(value: UncertainValue): string {
    return value.standardError === null
        ? formatWholeOrCentsCurrency(value.value)
        : `${formatWholeOrCentsCurrency(value.value)} ± ${formatWholeOrCentsCurrency(value.standardError)}`;
}

export function valueBasisText(
    inputs: ValueBasisInputs,
    rulebook: Pick<RulebookParameters, 'strategy'>,
    source: RulebookSource,
): string {
    const { strategy } = rulebook;
    return `These values use the strategy in ${rulebookOwnerText(source)} (${strategyText(strategy.winrate, strategy.rr, strategy.tradesPerDayMax, 'up to ')}) and its documented sizing. EV per attempt in the results panel uses the page inputs instead (${strategyText(inputs.winrate, inputs.rrRatio, inputs.tradesPerDay, '')}, with the risk per trade you entered), so the two figures differ whenever these differ.`;
}

export function valueCardsInputFor(
    inputs: ValueCardsCalculatorInputs,
    rulebook: RulebookParameters,
): ValueCardsInput {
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
    const parsedPolicy = enginePolicySchema.safeParse({
        ...builtPolicy,
        payoutRequestOverride: effectivePayoutRequestSize,
        retainedCushionRequest:
            inputs.retainedCushion ?? builtPolicy.retainedCushionRequest,
    });
    if (!parsedPolicy.success) {
        return {
            kind: ValueCardsInputKind.Refused,
            reason: parsedPolicy.error.issues
                .map(
                    (issue) =>
                        `${calculatorFieldLabelOf(issue.path)}: ${issue.message}`,
                )
                .join('; '),
        };
    }
    const policy: EnginePolicy = parsedPolicy.data;
    const cards: ValueCardsSpec = {
        plan: planReferenceOf(plan),
        spec: {
            enginePolicy: policy,
            rulebook,
            run: {
                maxEvalDays: inputs.maxEvalDays,
                seed: inputs.seed,
                trials: inputs.trials,
            },
        },
    };
    return { cards, kind: ValueCardsInputKind.Ready };
}

export function valueChainCardFailures(
    engineText: EngineText,
    result: ValueChainResult,
): readonly ValueChainCardFailure[] {
    return result.failedSteps
        .toSorted(
            (left, right) =>
                VALUE_CHAIN_STEP_ORDER.indexOf(left.kind) -
                VALUE_CHAIN_STEP_ORDER.indexOf(right.kind),
        )
        .map((failure) => ({
            kind: failure.kind,
            text: `${engineText.t(`advisor.value.step.${failure.kind}`)}: ${failure.reason}`,
        }));
}

export function valueChainCardSteps(
    result: ValueChainResult,
): readonly ValueChainCardStep[] {
    return result.steps.map((step) => {
        const precedingKind =
            VALUE_CHAIN_STEP_ORDER[
                VALUE_CHAIN_STEP_ORDER.indexOf(step.kind) - 1
            ];
        const previous =
            precedingKind === undefined
                ? null
                : (result.steps.find(
                      (candidate) => candidate.kind === precedingKind,
                  ) ?? null);
        return {
            assumptions: step.assumptions,
            creditFree: step.value.creditFree,
            creditInclusive: step.value.creditInclusive,
            cumulativePayoutTrigger: step.value.cumulativePayoutTrigger,
            gapFromPrevious:
                previous === null
                    ? null
                    : valueGap(
                          previous.value,
                          step.value,
                          CreditBasis.CreditFree,
                      ),
            kind: step.kind,
            liveTransfer: step.value.liveTransfer,
        };
    });
}

export function valueChainToolsRequest(
    cards: ValueCardsSpec,
    runId: number,
): ValueChainToolsRequest {
    return {
        kind: ToolsRequestKind.ValueChain,
        plan: cards.plan,
        runId,
        spec: cards.spec,
    };
}

function strategyText(
    winrate: number,
    rewardToRisk: number,
    tradesPerDay: number,
    tradesPrefix: string,
): string {
    return `${formatPercent(winrate)} winrate, ${rewardToRisk.toFixed(2)}:1 reward to risk, ${tradesPrefix}${String(tradesPerDay)} ${tradesPerDay === 1 ? 'trade' : 'trades'} a day`;
}
