import { describeUnscorableLadderRun } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ladderUnscorable';
import { payoutBlockReasonText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';
import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type Messages } from '~/lib/i18n/messages';
import {
    type Dollars,
    oneContractRisk,
    type Plan,
    resolvePositionSizing,
    wholeContractCount,
} from '~/lib/prop-calculator';
import {
    type AccountAction,
    type Advice,
    type AdviceProvenance,
    AdviceSource,
    AdviceStalenessKind,
    type Assumption,
    type AssumptionBias,
    assumptionText,
    type CappedAmount,
    type DailyPlanCard,
    dailyPlanEndText,
    DayStopReason,
    type DifferenceReason,
    differenceReasonText,
    documentedRuleLabel,
    type DocumentedSizing,
    dpAdviceGapText,
    type DpAdviceRow,
    type DpAdviceSamples,
    type DpAdviceStalenessReason,
    dpGateFailureText,
    dpMoney,
    type DpRiskSample,
    DpSamplesKind,
    DpSamplesUnavailableReason,
    type EngineOptimum,
    type EngineOptimumRequest,
    type EngineOptimumRunnerResult,
    type FirmMinimumAboveRequestNotice,
    FundedFromStateOptimumResultKind,
    FundedSweepOptimumResultKind,
    fundedWinnerRiskAt,
    isWindowLimitBinding,
    type LadderEngineOptimumResult,
    LadderEngineOptimumResultKind,
    ladderRefusalText,
    type LadderScoredEngineOptimumResult,
    type LedgerLadderRow,
    ledgerRecordedLadderFor,
    nextPayoutEvidenceText,
    type NextPayoutProjectionEngineOptimumResult,
    NextPayoutTimingKind,
    nextPayoutTimingOf,
    type PayoutAdvice,
    type PayoutCap,
    PayoutCapKind,
    type PayoutRequestDecision,
    PayoutRequestDecisionKind,
    type PayoutSizeSweepEngineOptimumResult,
    PayoutSizeSweepResultKind,
    type PayoutSizeSweepRow,
    type PayoutWait,
    PayoutWaitBasis,
    type PersonalCaps,
    personalPayoutOverrideWarningText,
    type RungPlacement,
    SizingConstraint,
    type SizingPlacement,
    SizingStage,
    StartBasis,
    storedDpIneligibilityText,
} from '~/lib/prop-calculator/advisor';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    fundedCandidateLabelText,
    FundedCandidateRefusal,
    type FundedCandidateRefusalDetail,
} from '~/lib/prop-calculator/optimize';
import { type DpValueSample } from '~/lib/schemas/propAccountOutputs';

import { accountActionFor } from './accountActionModel';

export { payoutBlockReasonText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/payoutPlanner/payoutPlannerModel';

export enum AdviceDisplayKind {
    Ready = 'ready',
    Stale = 'stale',
}

export enum OptimumFigureKind {
    BustRate = 'bust-rate',
    CostPerFunded = 'cost-per-funded',
    CreditFreeMonthlyNet = 'credit-free-monthly-net',
    DaysToFunded = 'days-to-funded',
    FreshAttemptFailDays = 'fresh-attempt-fail-days',
    FreshAttemptPassDays = 'fresh-attempt-pass-days',
    FreshAttemptPassRate = 'fresh-attempt-pass-rate',
    MonthlyNet = 'monthly-net',
    PassRate = 'pass-rate',
    SessionsToFirstPayout = 'sessions-to-first-payout',
}

export enum OptimumRowStatus {
    LeftOut = 'left-out',
    Ready = 'ready',
}

enum FigureUnit {
    Currency = 'currency',
    Days = 'days',
    Percent = 'percent',
}

export interface AdviceTexts {
    readonly detail: AccountDetailText;
    readonly engine: EngineText;
    readonly toolPages: ToolPagesText;
    readonly tools: ToolsText;
}

export type AdviceViewModel = ReadyAdviceViewModel | StaleAdviceViewModel;

export interface AssumptionView {
    readonly bias: AssumptionBias;
    readonly kind: Assumption['kind'];
    readonly text: string;
}

export interface CappedAmountView {
    readonly amount: number;
    readonly constraint: SizingConstraint;
    readonly text: string;
}

export interface DailyPlanCardViewModel {
    readonly consistencyNoteText: null | string;
    readonly cushion: number;
    readonly dailyLossCap: CappedAmountView;
    readonly dailyLossRoom: null | number;
    readonly dailyProfitCeiling: CappedAmountView | null;
    readonly emptyText: string;
    readonly oneContractRisk: null | number;
    readonly profitCeiling: CappedAmountView | null;
    readonly rungPlacements: readonly RungPlacement[];
    readonly rungs: readonly RungView[];
    readonly stopCappedByText: readonly string[];
    readonly stopReasonText: string;
    readonly tradesPerWindow: null | number;
}

export interface OptimumFigureView {
    readonly kind: OptimumFigureKind;
    readonly label: string;
    readonly standardError: null | number;
    readonly standardErrorText: null | string;
    readonly value: number;
    readonly valueText: string;
}

export interface OptimumRowView {
    readonly figures: readonly OptimumFigureView[];
    readonly label: string;
    readonly ladder: null | readonly number[];
    readonly source: AdviceSource;
    readonly standardError: null | number;
    readonly status: OptimumRowStatus;
    readonly text: string;
    readonly value: null | number;
}

export interface PayoutAdviceViewModel {
    readonly capTexts: readonly string[];
    readonly documentedText: string;
    readonly engineHorizonCredit: null | number;
    readonly highestPayout: null | number;
    readonly isHeldByCushion: boolean;
    readonly netAfterSplit: null | number;
    readonly noticeText: null | string;
    readonly personalOverrideWarningText: null | string;
    readonly requestAmount: null | number;
}

export interface PersonalLimits {
    readonly caps: PersonalCaps;
    readonly dailyLossLimit: Dollars | null;
    readonly viewContext?: AdviceViewContext;
}

export interface ReadyAdviceViewModel {
    readonly action: AccountAction;
    readonly assumptions: readonly AssumptionView[];
    readonly dailyPlanCard: DailyPlanCardViewModel | null;
    readonly documented: DocumentedSizing | null;
    readonly headline: string;
    readonly kind: AdviceDisplayKind.Ready;
    readonly optima: readonly OptimumRowView[];
    readonly payoutAdvice: null | PayoutAdviceViewModel;
    readonly provenance: AdviceProvenance;
    readonly reasons: readonly ReasonView[];
    readonly stage: SizingStage;
}

export interface ReasonView {
    readonly kind: DifferenceReason;
    readonly text: string;
}

interface AdviceViewContext {
    readonly placement: null | SizingPlacement;
    readonly plan: Plan;
}

type FigureLabelKey =
    keyof Messages['propAccountDetail']['adviceView']['figure'];

interface OptimumContext {
    readonly cushion: null | number;
    readonly placement: null | SizingPlacement;
}

interface PayoutRowFigures {
    readonly figures: readonly OptimumFigureView[];
    readonly headlineStandardError: null | number;
    readonly headlineValue: number;
}

interface RungView {
    readonly cappedByText: readonly string[];
    readonly risk: number;
    readonly runningLossAfter: number;
    readonly takeProfit: number;
}

interface StaleAdviceViewModel {
    readonly kind: AdviceDisplayKind.Stale;
    readonly provenance: AdviceProvenance;
    readonly stage: SizingStage;
}

const DP_CONFIG_KEY_PREFIX_LENGTH = 12;

const MS_PER_SECOND = 1000;

const NO_VALUE = 'none';

const RECORDED_DAY_PATTERN = /\d{4}-\d{2}-\d{2}/;

export enum DpSamplesViewKind {
    Sampled = 'sampled',
    Unavailable = 'unavailable',
}

export interface DpAdviceRecordInput extends Pick<
    DpAdviceRow,
    | 'assumedInstrument'
    | 'assumedStopPoints'
    | 'configKey'
    | 'eligible'
    | 'gaps'
    | 'gateFailure'
    | 'gateResult'
    | 'ineligibleReason'
    | 'objective'
    | 'runtimeMs'
    | 'samples'
    | 'solverVersion'
    | 'validated'
    | 'validationRef'
> {
    readonly id: string;
    readonly solvedAt: Date;
    readonly staleness: readonly DpAdviceStalenessReason[];
    readonly valueSamples: readonly DpValueSample[];
}

export interface DpAdviceRowsView {
    readonly hiddenCount: number;
    readonly hiddenText: null | string;
    readonly rows: readonly DpAdviceRowView[];
}

export interface DpAdviceRowView {
    readonly assumptionTexts: readonly string[];
    readonly eligibilityText: string;
    readonly gapTexts: readonly string[];
    readonly id: string;
    readonly isStale: boolean;
    readonly isValidated: boolean;
    readonly provenanceText: string;
    readonly samples: DpSamplesView;
    readonly staleTexts: readonly string[];
    readonly validationText: string;
    readonly valueNote: null | string;
    readonly valueTexts: readonly string[];
}

interface DpSampleLineView {
    readonly cushionText: string;
    readonly label: string;
    readonly riskTexts: readonly string[];
}

type DpSamplesView =
    | {
          readonly kind: DpSamplesViewKind.Sampled;
          readonly lines: readonly DpSampleLineView[];
          readonly stageText: string;
      }
    | { readonly kind: DpSamplesViewKind.Unavailable; readonly text: string };

export function adviceViewModel(
    texts: AdviceTexts,
    advice: Advice,
    limits: PersonalLimits,
): AdviceViewModel {
    const { detail: text, engine: engineText } = texts;
    if (advice.staleness.kind === AdviceStalenessKind.Stale) {
        return {
            kind: AdviceDisplayKind.Stale,
            provenance: advice.provenance,
            stage: advice.stage,
        };
    }
    const context = optimumContextOf(advice, limits);
    return {
        action: accountActionFor(advice).action,
        assumptions: advice.assumptions.map((assumption) =>
            assumptionViewOf(engineText, assumption),
        ),
        dailyPlanCard:
            advice.dailyPlanCard === null
                ? null
                : dailyPlanCardViewOf(text, engineText, advice.dailyPlanCard),
        documented: advice.documented,
        headline: text.t('adviceView.headline', {
            date: text.format.date(advice.provenance.snapshotDate),
            rule: documentedRuleLabel(engineText, advice.headline),
        }),
        kind: AdviceDisplayKind.Ready,
        optima: [
            ...advice.optima.flatMap((result) =>
                optimumRowsOf(texts, result, context).map((row) =>
                    withLimitsNote(text, row, result.source, limits),
                ),
            ),
            ...ledgerRowsOf(text, advice.stage, limits),
        ],
        payoutAdvice:
            advice.payoutAdvice === null
                ? null
                : payoutAdviceViewOf(texts, advice.payoutAdvice),
        provenance: advice.provenance,
        reasons: advice.differenceReasons.map((detail) => ({
            kind: detail.kind,
            text: differenceReasonText(engineText, detail),
        })),
        stage: advice.stage,
    };
}

export const DP_ADVICE_ROWS_SHOWN = 4;

export function dpAdviceRowViewsOf(
    text: AccountDetailText,
    engineText: EngineText,
    records: readonly DpAdviceRecordInput[],
): DpAdviceRowsView {
    const seenConfigKeys = new Set<string>();
    const latest = records
        .toSorted((a, b) => b.solvedAt.getTime() - a.solvedAt.getTime())
        .filter((record) => {
            if (seenConfigKeys.has(record.configKey)) return false;
            seenConfigKeys.add(record.configKey);
            return true;
        });
    const hiddenCount = Math.max(0, latest.length - DP_ADVICE_ROWS_SHOWN);
    return {
        hiddenCount,
        hiddenText:
            hiddenCount === 0
                ? null
                : text.t('adviceView.dp.hidden', { count: hiddenCount }),
        rows: latest
            .slice(0, DP_ADVICE_ROWS_SHOWN)
            .map((record) => dpAdviceRowViewOf(text, engineText, record)),
    };
}

export function figureTextOf(
    text: AccountDetailText,
    figure: OptimumFigureView,
): string {
    return figure.standardErrorText === null
        ? figure.valueText
        : text.t('adviceView.uncertain', {
              standardError: figure.standardErrorText,
              value: figure.valueText,
          });
}

export function ledgerRecordedLadderRowOf(
    text: AccountDetailText,
    row: LedgerLadderRow,
): OptimumRowView {
    const { format, t } = text;
    const recordedOn = recordedOnOf(row.provenance.file);
    const recorded = t('adviceView.ladder.recorded', {
        date: recordedOn === null ? NO_VALUE : format.date(recordedOn),
        ladder: ladderText(format, row.ladder),
    });
    return {
        figures: [
            figureOf(
                text,
                OptimumFigureKind.PassRate,
                'passRate',
                FigureUnit.Percent,
                row.passRate,
                null,
            ),
            figureOf(
                text,
                OptimumFigureKind.DaysToFunded,
                'daysToFunded',
                FigureUnit.Days,
                row.daysToFunded,
                null,
            ),
            figureOf(
                text,
                OptimumFigureKind.CostPerFunded,
                'costPerFunded',
                FigureUnit.Currency,
                row.costPerFundedAccount,
                null,
            ),
        ],
        label: t(`adviceView.source.${AdviceSource.LedgerRecordedLadder}`),
        ladder: row.ladder,
        source: AdviceSource.LedgerRecordedLadder,
        standardError: null,
        status: OptimumRowStatus.Ready,
        text: row.stale
            ? `${recorded} ${t('adviceView.ladder.recordedStale')}`
            : recorded,
        value: row.daysToFunded,
    };
}

export function leftOutOptimumRow(
    text: AccountDetailText,
    source: EngineOptimumRequest['source'],
    reason: string,
): OptimumRowView {
    return {
        figures: [],
        label: text.t(`adviceView.source.${source}`),
        ladder: null,
        source,
        standardError: null,
        status: OptimumRowStatus.LeftOut,
        text: text.t('shared.leftOut', { reason }),
        value: null,
    };
}

function appliedLimitsNoteOf(
    { format, t }: AccountDetailText,
    { caps, dailyLossLimit }: PersonalLimits,
): null | string {
    const { dailyProfitCap } = caps;
    if (dailyLossLimit === null) {
        return dailyProfitCap === null
            ? null
            : t('adviceView.limits.profit', {
                  profit: format.currency(dailyProfitCap, 2),
              });
    }
    const loss = format.currency(dailyLossLimit, 2);
    return dailyProfitCap === null
        ? t('adviceView.limits.loss', { loss })
        : t('adviceView.limits.both', {
              loss,
              profit: format.currency(dailyProfitCap, 2),
          });
}

function assumptionViewOf(
    engineText: EngineText,
    assumption: Assumption,
): AssumptionView {
    return {
        bias: assumption.bias,
        kind: assumption.kind,
        text: assumptionText(engineText, assumption),
    };
}

function cappedAmountViewOf(
    { t }: AccountDetailText,
    capped: CappedAmount,
): CappedAmountView {
    return {
        amount: capped.amount,
        constraint: capped.constraint,
        text: t(`adviceView.limitName.${capped.constraint}`),
    };
}

function dailyPlanCardViewOf(
    text: AccountDetailText,
    engineText: EngineText,
    card: DailyPlanCard,
): DailyPlanCardViewModel {
    return {
        consistencyNoteText:
            card.consistencyNote === null
                ? null
                : engineText.t(
                      `advisor.sizing.consistencyCeilingNote.${card.consistencyNote}`,
                  ),
        cushion: card.cushion,
        dailyLossCap: cappedAmountViewOf(text, card.dailyLossCap),
        dailyLossRoom: card.dailyLossRoom,
        dailyProfitCeiling:
            card.dailyProfitCeiling === null
                ? null
                : cappedAmountViewOf(text, card.dailyProfitCeiling),
        emptyText: emptyCardTextOf(text, card),
        oneContractRisk: card.oneContractRisk,
        profitCeiling:
            card.profitCeiling === null
                ? null
                : cappedAmountViewOf(text, card.profitCeiling),
        rungPlacements: card.rungPlacements,
        rungs: card.rungs.map((rung) => ({
            cappedByText: rung.cappedBy.map((constraint) =>
                text.t(`adviceView.limitName.${constraint}`),
            ),
            risk: rung.risk,
            runningLossAfter: rung.runningLossAfter,
            takeProfit: rung.takeProfit,
        })),
        stopCappedByText: card.stopCappedBy.map((constraint) =>
            text.t(`adviceView.limitName.${constraint}`),
        ),
        stopReasonText: dailyPlanEndText(engineText, card),
        tradesPerWindow: isWindowLimitBinding(card)
            ? card.maxTradesPerWindow
            : null,
    };
}

function dpAdviceRowViewOf(
    text: AccountDetailText,
    engineText: EngineText,
    record: DpAdviceRecordInput,
): DpAdviceRowView {
    return {
        assumptionTexts: dpAssumptionTextsOf(text, record),
        eligibilityText: dpEligibilityTextOf(text, engineText, record),
        gapTexts: record.gaps.map((gap) => dpAdviceGapText(engineText, gap)),
        id: record.id,
        isStale: record.staleness.length > 0,
        isValidated: record.validated,
        provenanceText: dpProvenanceTextOf(text, engineText, record),
        samples: dpSamplesViewOf(text, engineText, record.samples),
        staleTexts: record.staleness.map((reason) =>
            text.t(`adviceView.dp.stale.${reason}`),
        ),
        validationText: dpValidationTextOf(text, engineText, record),
        valueNote:
            !record.validated && record.valueSamples.length > 0
                ? text.t('adviceView.dp.valuesHidden')
                : null,
        valueTexts: record.validated
            ? record.valueSamples.map((sample) =>
                  dpValueText(text, engineText, sample),
              )
            : [],
    };
}

function dpAssumptionTextsOf(
    { format, t }: AccountDetailText,
    record: DpAdviceRecordInput,
): readonly string[] {
    if (
        record.assumedInstrument !== null &&
        record.assumedStopPoints !== null
    ) {
        return [
            t('adviceView.dp.assumedPlacement', {
                instrument: record.assumedInstrument,
                stop: format.exact(record.assumedStopPoints),
            }),
        ];
    }
    return record.samples.kind === DpSamplesKind.Sampled &&
        record.samples.samples.some((sample) => sample.placedRiskCents !== null)
        ? [t('adviceView.dp.unstoredPlacement')]
        : [];
}

function dpEligibilityTextOf(
    text: AccountDetailText,
    engineText: EngineText,
    record: DpAdviceRecordInput,
): string {
    if (record.eligible) return text.t('adviceView.dp.eligible');
    return record.ineligibleReason === null
        ? text.t('adviceView.dp.notEligible')
        : text.t('adviceView.dp.notEligibleBecause', {
              reason: storedDpIneligibilityText(
                  engineText,
                  record.ineligibleReason,
              ),
          });
}

function dpNotValidatedReasonOf(
    text: AccountDetailText,
    engineText: EngineText,
    record: DpAdviceRecordInput,
): string {
    if (record.gateFailure !== null) {
        return dpGateFailureText(
            engineText,
            record.gateFailure,
            record.gateResult,
        );
    }
    return record.eligible
        ? text.t('adviceView.dp.notStored')
        : text.t('adviceView.dp.noGateRun', {
              reason: engineText.t(
                  `advisor.dpAdvice.samplesUnavailable.${DpSamplesUnavailableReason.NotEligible}`,
              ),
          });
}

function dpProvenanceTextOf(
    text: AccountDetailText,
    engineText: EngineText,
    record: DpAdviceRecordInput,
): string {
    const { format, t } = text;
    const values = {
        config: record.configKey.slice(0, DP_CONFIG_KEY_PREFIX_LENGTH),
        date: format.date(record.solvedAt),
        objective: engineText.t(`advisor.objective.label.${record.objective}`),
        solver: String(record.solverVersion),
    };
    return record.runtimeMs > 0
        ? t('adviceView.dp.solved', {
              ...values,
              seconds: format.number(record.runtimeMs / MS_PER_SECOND, 1),
          })
        : t('adviceView.dp.recorded', values);
}

function dpRungLabel({ t }: AccountDetailText, offset: number): string {
    if (offset === 0) return t('adviceView.dp.rungAtState');
    return offset > 0
        ? t('adviceView.dp.rungsUp', { count: offset })
        : t('adviceView.dp.rungsDown', { count: -offset });
}

function dpSampleLineViewOf(
    text: AccountDetailText,
    engineText: EngineText,
    offset: number,
    samples: readonly DpRiskSample[],
): DpSampleLineView {
    const ordered = samples.toSorted((a, b) => a.tradeIndex - b.tradeIndex);
    return {
        cushionText: dpMoney(engineText, ordered[0]?.cushionCents ?? 0),
        label: dpRungLabel(text, offset),
        riskTexts: ordered.map((sample) => {
            const values = {
                risk: dpMoney(engineText, sample.riskCents),
                trade: String(sample.tradeIndex + 1),
            };
            return sample.placedRiskCents === null
                ? text.t('adviceView.dp.intendedRisk', values)
                : text.t('adviceView.dp.placedRisk', {
                      ...values,
                      placed: dpMoney(engineText, sample.placedRiskCents),
                  });
        }),
    };
}

function dpSamplesViewOf(
    text: AccountDetailText,
    engineText: EngineText,
    samples: DpAdviceSamples,
): DpSamplesView {
    if (samples.kind === DpSamplesKind.Unavailable) {
        return {
            kind: DpSamplesViewKind.Unavailable,
            text: text.t('adviceView.dp.samplesUnavailable', {
                reason: engineText.t(
                    `advisor.dpAdvice.samplesUnavailable.${samples.reason}`,
                ),
            }),
        };
    }
    const offsets = [
        ...new Set(samples.samples.map((sample) => sample.rungOffset)),
    ].toSorted((a, b) => a - b);
    return {
        kind: DpSamplesViewKind.Sampled,
        lines: offsets.map((offset) =>
            dpSampleLineViewOf(
                text,
                engineText,
                offset,
                samples.samples.filter(
                    (sample) => sample.rungOffset === offset,
                ),
            ),
        ),
        stageText: text.t(`adviceView.dp.stage.${samples.stage}`),
    };
}

function dpValidationTextOf(
    text: AccountDetailText,
    engineText: EngineText,
    record: DpAdviceRecordInput,
): string {
    if (!record.validated) {
        return text.t('adviceView.dp.notValidated', {
            reason: dpNotValidatedReasonOf(text, engineText, record),
        });
    }
    return record.validationRef === null
        ? text.t('adviceView.dp.validated')
        : text.t('adviceView.dp.validatedBy', {
              reference: record.validationRef,
          });
}

function dpValueText(
    text: AccountDetailText,
    engineText: EngineText,
    sample: DpValueSample,
): string {
    const money = (cents: null | number) =>
        cents === null ? NO_VALUE : dpMoney(engineText, cents);
    return text.t(`adviceView.dp.value.${sample.kind}`, {
        adjusted: money(sample.rateAdjustedValueCents),
        risk: money(sample.riskCents),
        value: dpMoney(engineText, sample.valueCents),
    });
}

function emptyCardTextOf(
    { t }: AccountDetailText,
    card: DailyPlanCard,
): string {
    const binding = card.dailyProfitCeiling ?? card.profitCeiling;
    return t(
        card.rungs.length === 0 &&
            card.stopReason === DayStopReason.CeilingReached &&
            binding?.constraint === SizingConstraint.ConsistencyCap
            ? 'adviceView.emptyConsistency'
            : 'adviceView.emptyNoTrade',
    );
}

function figureOf(
    { format, t }: AccountDetailText,
    kind: OptimumFigureKind,
    label: FigureLabelKey,
    unit: FigureUnit,
    value: number,
    standardError: null | number,
    trials: null | number = null,
): OptimumFigureView {
    return {
        kind,
        label: t(`adviceView.figure.${label}`),
        standardError,
        standardErrorText:
            standardError === null ||
            !Number.isFinite(standardError) ||
            (standardError === 0 && unit === FigureUnit.Percent)
                ? null
                : figureValueText(format, unit, standardError),
        value,
        valueText:
            unit === FigureUnit.Percent
                ? format.simulatedShare(value, trials)
                : figureValueText(format, unit, value),
    };
}

function figureValueText(
    format: LocaleFormat,
    unit: FigureUnit,
    value: number,
): string {
    switch (unit) {
        case FigureUnit.Currency: {
            return format.currency(value);
        }
        case FigureUnit.Days: {
            return format.number(value, 1);
        }
        case FigureUnit.Percent: {
            return format.percent(value);
        }
    }
}

function firmMinimumNoticeText(
    { format, t }: AccountDetailText,
    notice: FirmMinimumAboveRequestNotice,
): string {
    return t('adviceView.firmMinimum', {
        minimum: format.currency(notice.minimumRequestAmount, 2),
        requested: format.currency(notice.requestedAmount, 2),
    });
}

function fundedRefusalText(
    text: AccountDetailText,
    refusal: FundedCandidateRefusalDetail,
): string {
    return refusal.kind === FundedCandidateRefusal.InvalidLists
        ? text.writeError(refusal.issues)
        : text.t(`adviceView.fundedRefusal.${refusal.kind}`);
}

function fundedWinnerSentence(
    { format, t }: AccountDetailText,
    engineText: EngineText,
    optimum: Pick<EngineOptimum, 'label' | 'policy'>,
    { cushion, placement }: OptimumContext,
): string {
    if (cushion === null) return '';
    const risk = fundedWinnerRiskAt(optimum.policy, cushion);
    const values = {
        candidate: fundedCandidateLabelText(engineText, optimum.label),
        cushion: format.wholeOrCentsCurrency(cushion),
        risk: format.wholeOrCentsCurrency(risk),
    };
    const resolved =
        placement === null
            ? null
            : resolvePositionSizing(placement.instrument, placement.stopPoints);
    if (resolved === null) return t('adviceView.winner.plain', values);
    const contracts = wholeContractCount(risk, resolved);
    const placed = {
        ...values,
        stop: format.exact(resolved.stopPoints),
        symbol: resolved.instrument.symbol,
    };
    return contracts === 0
        ? t('adviceView.winner.belowOneContract', placed)
        : t('adviceView.winner.contracts', {
              ...placed,
              contractRisk: format.wholeOrCentsCurrency(
                  contracts * oneContractRisk(resolved),
              ),
              count: contracts,
          });
}

function joinedSentences(...sentences: readonly string[]): string {
    return sentences.filter((sentence) => sentence !== '').join(' ');
}

function ladderOptimumRowOf(
    texts: AdviceTexts,
    result: LadderEngineOptimumResult,
): OptimumRowView {
    switch (result.kind) {
        case LadderEngineOptimumResultKind.Refused: {
            return leftOutOptimumRow(
                texts.detail,
                result.source,
                `${ladderRefusalText(texts.engine, result.refusal)}.`,
            );
        }
        case LadderEngineOptimumResultKind.Scored: {
            return scoredLadderRowOf(texts, result);
        }
    }
}

function ladderText(format: LocaleFormat, ladder: readonly number[]): string {
    return ladder.map((rung) => format.wholeOrCentsCurrency(rung)).join(', ');
}

function ledgerRowsOf(
    text: AccountDetailText,
    stage: SizingStage,
    limits: PersonalLimits,
): readonly OptimumRowView[] {
    const plan = limits.viewContext?.plan;
    if (plan === undefined || stage !== SizingStage.Eval) return [];
    const row = ledgerRecordedLadderFor(
        plan.id.firm,
        'variant' in plan.id ? plan.id.variant : null,
    );
    return row === null ? [] : [ledgerRecordedLadderRowOf(text, row)];
}

function limitsNoteOf(
    text: AccountDetailText,
    source: EngineOptimumRunnerResult['source'],
    limits: PersonalLimits,
): null | string {
    switch (source) {
        case AdviceSource.FundedSweepFresh:
        case AdviceSource.FundedSweepFromState:
        case AdviceSource.NextPayoutProjection:
        case AdviceSource.PayoutSizeSweep: {
            return appliedLimitsNoteOf(text, limits);
        }
        case AdviceSource.LadderSearchFresh:
        case AdviceSource.LadderSearchFromState: {
            const note = appliedLimitsNoteOf(text, limits);
            return note === null
                ? null
                : `${note} ${text.t('adviceView.limits.ladder')}`;
        }
    }
}

function nextPayoutProjectionRowOf(
    text: AccountDetailText,
    engineText: EngineText,
    result: NextPayoutProjectionEngineOptimumResult,
): OptimumRowView {
    const { projection } = result;
    const evidence = nextPayoutEvidenceText(engineText, projection);
    const timing = nextPayoutTimingOf(projection);
    const row = {
        figures: [],
        label: text.t(`adviceView.source.${result.source}`),
        ladder: null,
        source: result.source,
        status: OptimumRowStatus.Ready,
    };
    switch (timing.kind) {
        case NextPayoutTimingKind.AlreadyEligible: {
            return {
                ...row,
                standardError: null,
                text: text.t('adviceView.nextPayout.statement', {
                    evidence,
                    statement: engineText.t('advisor.nextPayout.eligibleNow'),
                }),
                value: null,
            };
        }
        case NextPayoutTimingKind.InDays: {
            return {
                ...row,
                figures: [
                    figureOf(
                        text,
                        OptimumFigureKind.SessionsToFirstPayout,
                        'sessionsToPayout',
                        FigureUnit.Days,
                        timing.sessionDays.value,
                        timing.sessionDays.standardError,
                    ),
                ],
                standardError: timing.sessionDays.standardError,
                text: text.t('adviceView.nextPayout.expected', {
                    among: engineText.t('advisor.nextPayout.amongPaying'),
                    evidence,
                    sessions: text.format.number(timing.sessionDays.value, 1),
                }),
                value: timing.sessionDays.value,
            };
        }
        case NextPayoutTimingKind.NeedsNewSnapshot: {
            return {
                ...row,
                standardError: null,
                text: text.t('adviceView.nextPayout.statement', {
                    evidence,
                    statement: engineText.t(
                        'advisor.nextPayout.payoutAfterSnapshot',
                    ),
                }),
                value: null,
            };
        }
        case NextPayoutTimingKind.NoTrialPaid: {
            return {
                ...row,
                standardError: null,
                text: text.t('adviceView.nextPayout.statement', {
                    evidence,
                    statement: engineText.t('advisor.nextPayout.noTrialPaid'),
                }),
                value: null,
            };
        }
    }
}

function optimumContextOf(
    advice: Advice,
    limits: PersonalLimits,
): OptimumContext {
    return {
        cushion: advice.dailyPlanCard?.cushion ?? null,
        placement: limits.viewContext?.placement ?? null,
    };
}

function optimumRowsOf(
    texts: AdviceTexts,
    result: EngineOptimumRunnerResult,
    context: OptimumContext,
): readonly OptimumRowView[] {
    const { detail: text, engine: engineText } = texts;
    const { t } = text;
    switch (result.source) {
        case AdviceSource.FundedSweepFresh: {
            const { sweep } = result;
            if (sweep.kind === FundedSweepOptimumResultKind.NoCandidates) {
                return [
                    leftOutOptimumRow(
                        text,
                        result.source,
                        fundedRefusalText(text, sweep.refusal),
                    ),
                ];
            }
            const { optimum } = sweep;
            return [
                {
                    figures: [
                        figureOf(
                            text,
                            OptimumFigureKind.MonthlyNet,
                            'monthlyNetExpected',
                            FigureUnit.Currency,
                            optimum.expectedMonthlyNet,
                            optimum.expectedMonthlyNetStandardError,
                        ),
                        figureOf(
                            text,
                            OptimumFigureKind.CreditFreeMonthlyNet,
                            'realizedMonthlyNet',
                            FigureUnit.Currency,
                            optimum.expectedMonthlyRealizedNet,
                            optimum.expectedMonthlyRealizedNetStandardError,
                        ),
                    ],
                    label: t(`adviceView.source.${result.source}`),
                    ladder: null,
                    source: result.source,
                    standardError: optimum.expectedMonthlyNetStandardError,
                    status: OptimumRowStatus.Ready,
                    text: joinedSentences(
                        t('adviceView.assumes.newAccount'),
                        fundedWinnerSentence(
                            text,
                            engineText,
                            optimum,
                            context,
                        ),
                    ),
                    value: optimum.expectedMonthlyNet,
                },
            ];
        }
        case AdviceSource.FundedSweepFromState: {
            const { sweep } = result;
            if (sweep.kind === FundedFromStateOptimumResultKind.NoCandidates) {
                return [
                    leftOutOptimumRow(
                        text,
                        result.source,
                        fundedRefusalText(text, sweep.refusal),
                    ),
                ];
            }
            const { optimum } = sweep;
            return [
                {
                    figures: [
                        figureOf(
                            text,
                            OptimumFigureKind.MonthlyNet,
                            'cashFromHere',
                            FigureUnit.Currency,
                            optimum.fromStateExpectedCash,
                            optimum.fromStateExpectedCashStandardError,
                        ),
                        figureOf(
                            text,
                            OptimumFigureKind.CreditFreeMonthlyNet,
                            'realizedCash',
                            FigureUnit.Currency,
                            optimum.fromStateExpectedRealizedCash,
                            optimum.fromStateExpectedRealizedCashStandardError,
                        ),
                    ],
                    label: t(`adviceView.source.${result.source}`),
                    ladder: null,
                    source: result.source,
                    standardError: optimum.fromStateExpectedCashStandardError,
                    status: OptimumRowStatus.Ready,
                    text: joinedSentences(
                        t('adviceView.assumes.flatRisk'),
                        fundedWinnerSentence(
                            text,
                            engineText,
                            optimum,
                            context,
                        ),
                    ),
                    value: optimum.fromStateExpectedCash,
                },
            ];
        }
        case AdviceSource.LadderSearchFresh:
        case AdviceSource.LadderSearchFromState: {
            return [ladderOptimumRowOf(texts, result)];
        }
        case AdviceSource.NextPayoutProjection: {
            return [nextPayoutProjectionRowOf(text, engineText, result)];
        }
        case AdviceSource.PayoutSizeSweep: {
            return payoutSizeSweepRowsOf(text, result);
        }
    }
}

function payoutAdviceViewOf(
    texts: AdviceTexts,
    advice: PayoutAdvice,
): PayoutAdviceViewModel {
    const { detail: text, engine: engineText } = texts;
    const { documented } = advice;
    return {
        capTexts: advice.caps.map((cap) => payoutCapText(text, cap)),
        documentedText: payoutRequestDecisionText(texts, documented),
        engineHorizonCredit: advice.engineHorizonCredit,
        highestPayout: advice.highestPayout,
        isHeldByCushion:
            advice.ruleCappedWithdrawable !== null &&
            advice.caps.every(
                (cap) =>
                    cap.kind === PayoutCapKind.RemainingPayouts ||
                    !cap.limitsWithdrawable,
            ),
        netAfterSplit: advice.netAfterSplit,
        noticeText:
            documented.kind === PayoutRequestDecisionKind.Request &&
            documented.notice !== null
                ? firmMinimumNoticeText(text, documented.notice)
                : null,
        personalOverrideWarningText:
            advice.personalOverrideWarning === undefined
                ? null
                : personalPayoutOverrideWarningText(
                      engineText,
                      advice.personalOverrideWarning,
                  ),
        requestAmount:
            documented.kind === PayoutRequestDecisionKind.Request
                ? documented.requestAmount
                : null,
    };
}

function payoutCapText(
    { format, t }: AccountDetailText,
    cap: PayoutCap,
): string {
    switch (cap.kind) {
        case PayoutCapKind.BalanceShare: {
            return t('adviceView.cap.balanceShare', {
                amount: format.currency(cap.amount, 2),
                limits: cap.limitsWithdrawable ? 'yes' : 'no',
                share: format.percent(cap.share, 0),
            });
        }
        case PayoutCapKind.RemainingPayouts: {
            return t('adviceView.cap.remainingPayouts', {
                count: cap.remaining,
            });
        }
        case PayoutCapKind.RequestCap: {
            return t('adviceView.cap.request', {
                amount: format.currency(cap.amount, 2),
                limits: cap.limitsWithdrawable ? 'yes' : 'no',
            });
        }
    }
}

function payoutRequestDecisionText(
    { detail, engine, toolPages }: AdviceTexts,
    decision: PayoutRequestDecision,
): string {
    const { format, t } = detail;
    switch (decision.kind) {
        case PayoutRequestDecisionKind.NotEligible: {
            const reasonText = payoutBlockReasonText(
                toolPages,
                engine,
                decision.reason,
            );
            return t('adviceView.payout.notEligible', {
                reason: sentenceOf(reasonText),
            });
        }
        case PayoutRequestDecisionKind.Request: {
            return t('adviceView.payout.request', {
                amount: format.currency(decision.requestAmount, 2),
                basis: engine.t(
                    `advisor.sizing.retainedCushionBasis.${decision.retainedCushionBasis}`,
                ),
                cushion: format.currency(decision.retainedCushion, 2),
            });
        }
        case PayoutRequestDecisionKind.Unreachable: {
            return t('adviceView.payout.unreachable');
        }
        case PayoutRequestDecisionKind.Wait: {
            return payoutWaitText(detail, decision.wait);
        }
    }
}

function payoutRowFiguresOf(
    text: AccountDetailText,
    row: PayoutSizeSweepRow,
): PayoutRowFigures {
    const isFresh = row.kind === StartBasis.Fresh;
    const inclusive = isFresh
        ? {
              standardError: row.out.estimates.expectedMonthlyNet.standardError,
              value: row.out.expectedMonthlyNet,
          }
        : {
              standardError:
                  row.out.estimates.fromStateExpectedCash.standardError,
              value: row.out.fromStateExpectedCash,
          };
    const creditFree = isFresh
        ? {
              standardError:
                  row.out.estimates.expectedMonthlyRealizedNet.standardError,
              value: row.out.expectedMonthlyRealizedNet,
          }
        : {
              standardError:
                  row.out.estimates.fromStateExpectedRealizedCash.standardError,
              value: row.out.fromStateExpectedRealizedCash,
          };
    const monthly = figureOf(
        text,
        OptimumFigureKind.MonthlyNet,
        isFresh ? 'monthlyNet' : 'cashFromHere',
        FigureUnit.Currency,
        inclusive.value,
        inclusive.standardError,
    );
    const free = figureOf(
        text,
        OptimumFigureKind.CreditFreeMonthlyNet,
        isFresh ? 'creditFreeMonthlyNet' : 'creditFreeCash',
        FigureUnit.Currency,
        creditFree.value,
        creditFree.standardError,
    );
    const bust = figureOf(
        text,
        OptimumFigureKind.BustRate,
        'bustRate',
        FigureUnit.Percent,
        row.out.fundedBustProbability,
        null,
        row.out.netValues.length,
    );
    return {
        figures: [monthly, free, bust],
        headlineStandardError: inclusive.standardError,
        headlineValue: inclusive.value,
    };
}

function payoutSizeSweepRowsOf(
    text: AccountDetailText,
    result: PayoutSizeSweepEngineOptimumResult,
): readonly OptimumRowView[] {
    const { sweep } = result;
    if (sweep.kind === PayoutSizeSweepResultKind.NoOptimum) {
        return [
            leftOutOptimumRow(
                text,
                result.source,
                text.writeError(sweep.issue),
            ),
        ];
    }
    const { creditSensitive, personalOverride, winner } = sweep.optimum;
    const { format, t } = text;
    const source = t(`adviceView.source.${result.source}`);
    const winnerSize = format.currency(winner.requestSize);
    const winnerFigures = payoutRowFiguresOf(text, winner);
    const winnerRow: OptimumRowView = {
        figures: winnerFigures.figures,
        label: source,
        ladder: null,
        source: result.source,
        standardError: winnerFigures.headlineStandardError,
        status: OptimumRowStatus.Ready,
        text: joinedSentences(
            t(
                winner.kind === StartBasis.Fresh
                    ? 'adviceView.assumes.newAccount'
                    : 'adviceView.assumes.payoutAmount',
            ),
            t('adviceView.bestPayoutSize', {
                sensitivity: creditSensitive ? 'sensitive' : 'none',
                size: winnerSize,
            }),
        ),
        value: winnerFigures.headlineValue,
    };
    if (personalOverride === null) return [winnerRow];
    const overrideFigures = payoutRowFiguresOf(text, personalOverride.row);
    const ownSize = format.currency(personalOverride.row.requestSize);
    return [
        winnerRow,
        {
            figures: overrideFigures.figures,
            label: t('adviceView.optimumLabel.ownRequest', {
                amount: ownSize,
                source,
            }),
            ladder: null,
            source: result.source,
            standardError: overrideFigures.headlineStandardError,
            status: OptimumRowStatus.Ready,
            text: t('adviceView.ownPayoutRequest', { amount: ownSize }),
            value: overrideFigures.headlineValue,
        },
    ];
}

function payoutWaitText(
    { format, t }: AccountDetailText,
    wait: PayoutWait,
): string {
    switch (wait.basis) {
        case PayoutWaitBasis.CalendarDays: {
            return t('adviceView.payout.waitCalendarDays', {
                count: wait.daysStillNeeded,
            });
        }
        case PayoutWaitBasis.NoClosedForm: {
            return t('adviceView.payout.waitNoEstimate');
        }
        case PayoutWaitBasis.Profit: {
            const amount = format.currency(wait.profitStillNeeded, 2);
            return wait.largestDayProfit === undefined
                ? t('adviceView.payout.waitProfit', { amount })
                : t('adviceView.payout.waitProfitSpread', {
                      amount,
                      largest: format.currency(wait.largestDayProfit, 2),
                  });
        }
        case PayoutWaitBasis.QualifyingDays: {
            return t('adviceView.payout.waitQualifyingDays', {
                count: wait.daysStillNeeded,
            });
        }
    }
}

function recordedOnOf(file: string): null | string {
    return RECORDED_DAY_PATTERN.exec(file)?.[0] ?? null;
}

function scoredLadderRowOf(
    { detail: text, tools }: AdviceTexts,
    result: LadderScoredEngineOptimumResult,
): OptimumRowView {
    const { format, t } = text;
    const winner = result.ladder.bySpeed[0];
    const unscorableNote = describeUnscorableLadderRun(tools, result.ladder);
    if (winner === undefined) {
        return leftOutOptimumRow(
            text,
            result.source,
            unscorableNote ?? t('adviceView.ladder.noneScored'),
        );
    }
    const isFromState = result.source === AdviceSource.LadderSearchFromState;
    const fresh = isFromState ? winner.freshAttempt : undefined;
    const sentences = [
        t(
            isFromState
                ? 'adviceView.ladder.fastestFromState'
                : 'adviceView.ladder.fastest',
            { ladder: ladderText(format, winner.ladder) },
        ),
        ...(isFromState && winner.passRate === 1
            ? [t('adviceView.ladder.certainPass')]
            : []),
        ...(unscorableNote === null ? [] : [unscorableNote]),
    ];
    return {
        figures: [
            figureOf(
                text,
                OptimumFigureKind.PassRate,
                'passRate',
                FigureUnit.Percent,
                winner.passRate,
                winner.passRateStandardError,
                winner.trials,
            ),
            figureOf(
                text,
                OptimumFigureKind.DaysToFunded,
                'daysToFunded',
                FigureUnit.Days,
                winner.expectedDaysToFunded,
                winner.expectedDaysToFundedStandardError,
            ),
            figureOf(
                text,
                OptimumFigureKind.CostPerFunded,
                isFromState ? 'remainingCost' : 'costPerFunded',
                FigureUnit.Currency,
                winner.costPerFunded,
                winner.costPerFundedStandardError,
            ),
            ...(fresh === undefined
                ? []
                : [
                      figureOf(
                          text,
                          OptimumFigureKind.FreshAttemptPassRate,
                          'freshPassRate',
                          FigureUnit.Percent,
                          fresh.passRate,
                          fresh.passRateStandardError,
                          fresh.trials,
                      ),
                      figureOf(
                          text,
                          OptimumFigureKind.FreshAttemptPassDays,
                          'freshPassDays',
                          FigureUnit.Days,
                          fresh.meanDaysOnPass,
                          null,
                      ),
                      figureOf(
                          text,
                          OptimumFigureKind.FreshAttemptFailDays,
                          'freshFailDays',
                          FigureUnit.Days,
                          fresh.meanDaysOnFail,
                          null,
                      ),
                  ]),
        ],
        label: t(`adviceView.source.${result.source}`),
        ladder: winner.ladder,
        source: result.source,
        standardError: winner.expectedDaysToFundedStandardError,
        status: OptimumRowStatus.Ready,
        text: sentences.join(' '),
        value: winner.expectedDaysToFunded,
    };
}

function withLimitsNote(
    text: AccountDetailText,
    row: OptimumRowView,
    source: EngineOptimumRunnerResult['source'],
    limits: PersonalLimits,
): OptimumRowView {
    if (row.status === OptimumRowStatus.LeftOut) return row;
    const note = limitsNoteOf(text, source, limits);
    return note === null ? row : { ...row, text: `${row.text} ${note}` };
}
