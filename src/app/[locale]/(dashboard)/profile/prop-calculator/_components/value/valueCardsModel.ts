import { z } from 'zod';

import { planReferenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollModel';
import {
    rulebookOwnerText,
    type RulebookSource,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/rulebookSource';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { type CalculatorState } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/types';
import {
    ToolsWorkerPhase,
    type ToolsWorkerState,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/useToolsWorker';
import {
    type BankrollPlanReference,
    type FundedValueEstimateToolsRequest,
    ToolsRequestKind,
    type ValueChainToolsRequest,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type MessageKey } from '~/lib/i18n/Translator';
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

interface StrategyFigures {
    readonly isMaximum: boolean;
    readonly rewardToRisk: number;
    readonly tradesPerDay: number;
    readonly winrate: number;
}

const labelledFieldSchema = z.enum([
    'fundedHorizonDays',
    'instrument',
    'payoutRequestOverride',
    'rebuyLagDays',
    'retainedCushionRequest',
    'stopPoints',
] satisfies readonly MessageKey<'propTools.fieldLabel'>[]);

const positiveIntSchema = z.coerce.number().int().positive();

export function calculatorFieldLabelOf(
    { t }: ToolPagesText,
    toolsText: ToolsText,
    path: readonly PropertyKey[],
): string {
    const [key] = path;
    if (key === undefined) return t('value.unlabelledField');
    const labelled = labelledFieldSchema.safeParse(key);
    return labelled.success
        ? toolsText.t(`fieldLabel.${labelled.data}`)
        : path.map(String).join('.');
}

export function dollarRangeText(
    { format, t }: ToolPagesText,
    range: FundedValueSampleRange | null | undefined,
): null | string {
    return range === null || range === undefined
        ? null
        : t('fundedValue.range', {
              lower: format.wholeOrCentsCurrency(range.lower),
              upper: format.wholeOrCentsCurrency(range.upper),
          });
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
    { t }: ToolPagesText,
    engineText: EngineText,
    range: FundedValueSampleRange | null | undefined,
): string {
    return range === null || range === undefined
        ? t('fundedValue.tooFewTrials')
        : t('fundedValue.rangeCaption', {
              caption: engineText.t('advisor.value.sampleRange'),
              count: String(range.sampleSize),
          });
}

export function sampleRangeText(
    { format, t }: ToolPagesText,
    range: FundedValueSampleRange | null,
): null | string {
    return range === null
        ? null
        : t('fundedValue.range', {
              lower: format.fixed(range.lower, 2),
              upper: format.fixed(range.upper, 2),
          });
}

export function signedCurrencyText(
    format: LocaleFormat,
    amount: number,
): string {
    return `${amount >= 0 ? '+' : ''}${format.wholeOrCentsCurrency(amount)}`;
}

export function toolsWorkerCancelledText(
    { t }: ToolPagesText,
    state: ToolsWorkerState,
): null | string {
    return state.phase === ToolsWorkerPhase.Cancelled
        ? t('value.cancelled')
        : null;
}

export function toolsWorkerFailureReason(
    state: ToolsWorkerState,
): null | string {
    return state.phase === ToolsWorkerPhase.Failed ? state.reason : null;
}

export function uncertainCountText(
    format: LocaleFormat,
    value: UncertainValue,
): string {
    return value.standardError === null
        ? format.fixed(value.value, 2)
        : `${format.fixed(value.value, 2)} ± ${format.fixed(value.standardError, 2)}`;
}

export function uncertainCurrencyText(
    format: LocaleFormat,
    value: UncertainValue,
): string {
    return value.standardError === null
        ? format.wholeOrCentsCurrency(value.value)
        : `${format.wholeOrCentsCurrency(value.value)} ± ${format.wholeOrCentsCurrency(value.standardError)}`;
}

export function valueBasisText(
    text: ToolPagesText,
    inputs: ValueBasisInputs,
    rulebook: Pick<RulebookParameters, 'strategy'>,
    source: RulebookSource,
): string {
    const { strategy } = rulebook;
    return text.t('value.basis', {
        owner: rulebookOwnerText(text, source),
        pageStrategy: strategyText(text, {
            isMaximum: false,
            rewardToRisk: inputs.rrRatio,
            tradesPerDay: inputs.tradesPerDay,
            winrate: inputs.winrate,
        }),
        rulebookStrategy: strategyText(text, {
            isMaximum: true,
            rewardToRisk: strategy.rr,
            tradesPerDay: strategy.tradesPerDayMax,
            winrate: strategy.winrate,
        }),
    });
}

export function valueCardsInputFor(
    text: ToolPagesText,
    toolsText: ToolsText,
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
                        `${calculatorFieldLabelOf(text, toolsText, issue.path)}: ${issue.message}`,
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
    { format, t }: ToolPagesText,
    strategy: StrategyFigures,
): string {
    return t('value.strategy', {
        isMaximum: strategy.isMaximum ? 'yes' : 'no',
        ratio: format.fixed(strategy.rewardToRisk, 2),
        trades: strategy.tradesPerDay,
        tradesText: format.exact(strategy.tradesPerDay),
        winrate: format.percent(strategy.winrate),
    });
}
