import { planReferenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/bankroll/bankrollModel';
import {
    DEFAULT_FUNDED_HORIZON_DAYS,
    DEFAULT_MAX_EVAL_DAYS,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/calculatorReducer';
import {
    type BankrollPlanReference,
    type BankrollPlanVariantInputs,
    type NextRoundToolsRequest,
    ToolsRequestKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';
import { DEFAULT_REALIZED_HORIZON_DAYS } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext } from '~/lib/i18n/Translator';
import {
    accountRoundId,
    accountsPartText,
    compareText,
    type ExternalFirmName,
    type FirmColumns,
    firmKeyId,
    FirmKeyKind,
    firmKeyLabel,
    firmKeyOf,
    type LedgerRoundRow,
    measuredRebuyLagFromStats,
    minRateSamples,
    perAttemptNetCents,
    type PortfolioLedger,
    realizedOutcomes,
    replacementStats,
    RoundStatus,
    roundStatusLabel,
    type SampledEstimate,
    SampleKind,
    SampleLevel,
    summarizeCash,
    tooFewForRateText,
    usdCents,
    usdCentsFromDollars,
    usdCentsText,
} from '~/lib/prop-accounts';
import {
    roundCycle,
    type RoundFirmSummary,
    type RoundReturn,
    roundReturns,
    type RoundSuggestion,
    roundSuggestions,
    type ScaleGate,
    scaleGateFromLedger,
    ScaleGateStatus,
} from '~/lib/prop-accounts/bankroll';
import { type AccountsText } from '~/lib/prop-accounts/core';
import {
    ALL_FIRMS,
    CENTS_PER_DOLLAR,
    dollars,
    findFirm,
    fraction,
    parseFirmId,
    type Plan,
    type PlanOptIns,
    TRADING_DAYS_PER_MONTH,
    type TradingFirm,
} from '~/lib/prop-calculator';
import {
    buildEnginePolicy,
    type EnginePolicy,
    enginePolicySchema,
    type MeasuredRebuyLag,
    type RulebookParameters,
    type SampleThresholds,
} from '~/lib/prop-calculator/advisor';
import { documentedLiveTransferHazard } from '~/lib/prop-calculator/advisor/policy';
import { type EngineText } from '~/lib/prop-calculator/EngineText';
import {
    type BankrollPolicy,
    bankrollPolicyText,
    type BankrollTimelineResult,
    nothingBoughtText,
    projectionAssumptionsText,
} from '~/lib/prop-calculator/portfolioTimeline';

const ROUNDS_BOOTSTRAP_DRAWS = 500;
const ROUNDS_BOOTSTRAP_SEED = 20_260_927;
const NEXT_ROUND_TRIALS = 2000;

export enum NextRoundRecommendation {
    OptionA = 'optionA',
    OptionB = 'optionB',
}

export interface FirmSelectOption {
    readonly label: string;
    readonly value: string;
}

export interface NextRoundCardInputs {
    readonly availableCents: null | number;
    readonly ledger: PortfolioLedger;
    readonly rulebook: RulebookParameters;
    readonly runId: number;
    readonly today: string;
    readonly trades: number;
}

export interface NextRoundCardModel {
    readonly leftOutLabels: readonly string[];
    readonly measuredCycleDays: null | number;
    readonly modeledRr: number;
    readonly modeledWinrate: number;
    readonly planLabel: string;
    readonly realizedPassRate: null | {
        readonly n: number;
        readonly value: number;
    };
    readonly rebuyLagNote: string;
    readonly request: NextRoundToolsRequest;
    readonly roundId: string;
    readonly roundLabel: string;
    readonly scaleGate: ScaleGate;
}

export interface NextRoundOptionSummary {
    readonly medianMonthlyNet: string;
    readonly nothingBought: null | string;
    readonly pathRuin: string;
    readonly pRoundNetNegative: string;
    readonly scaleGateNote: null | string;
    readonly startingBankroll: string;
}

export interface NextRoundResultInputs {
    readonly dayBudget: number;
    readonly optionABudget: number;
    readonly optionAResult: BankrollTimelineResult;
    readonly optionBBudget: number;
    readonly optionBResult: BankrollTimelineResult;
    readonly scaleGate: ScaleGate;
}

export interface NextRoundResultSummary {
    readonly assumptionsText: string;
    readonly buyingPolicyText: string;
    readonly optionA: NextRoundOptionSummary;
    readonly optionB: NextRoundOptionSummary;
    readonly recommended: NextRoundRecommendation;
}

export interface RoundsPageModel {
    readonly perFirm: readonly RoundFirmSummaryRow[];
    readonly rounds: readonly RoundRow[];
    readonly suggestions: readonly RoundSuggestionRow[];
    readonly unassignedRoundCount: number;
}

export type RoundsText = TextContext<'propAccountPages.rounds'>;

export interface RoundSuggestionRow {
    readonly earliestPurchase: string;
    readonly firm: string;
    readonly firmValue: string;
    readonly key: string;
    readonly label: string;
    readonly latestPurchase: string;
    readonly memberAccountIds: readonly string[];
    readonly memberCount: number;
}

interface NextRoundEligibility {
    readonly firm: TradingFirm;
    readonly leftOutLabels: readonly string[];
    readonly payoutsCents: number;
    readonly plan: Plan;
    readonly planReference: BankrollPlanReference;
    readonly round: LedgerRoundRow;
    readonly spendCents: number;
}

interface RoundFirmSummaryRow {
    readonly closedRounds: string;
    readonly firm: string;
    readonly key: string;
    readonly max: string;
    readonly mean: string;
    readonly min: string;
    readonly rounds: string;
    readonly sampleLevel: null | SampleLevel;
    readonly sharePositive: string;
    readonly sortValues: RoundFirmSummarySortValues;
}

interface RoundFirmSummarySortValues {
    readonly closedRounds: number;
    readonly max: null | number;
    readonly mean: null | number;
    readonly min: null | number;
    readonly rounds: number;
    readonly sharePositive: null | number;
}

interface RoundRow {
    readonly budgetPercentUsed: null | number;
    readonly budgetText: string;
    readonly closedOn: null | string;
    readonly cycleDays: string;
    readonly firm: string;
    readonly id: string;
    readonly inProgressText: string;
    readonly label: string;
    readonly likeThisEndsNetNegativeClosedForm: string;
    readonly likeThisEndsNetNegativeModeled: string;
    readonly netCents: string;
    readonly openedOn: string;
    readonly openMemberCount: number;
    readonly ownOutcomeNetNegative: boolean;
    readonly payoutsCents: string;
    readonly realizedMultiple: string;
    readonly sortValues: RoundSortValues;
    readonly status: RoundStatus;
    readonly statusLabel: string;
    readonly toDateMultiple: string;
}

interface RoundSortValues {
    readonly cycleDays: null | number;
    readonly likeThisEndsNetNegative: null | number;
    readonly netCents: number;
    readonly payoutsCents: number;
    readonly realizedMultiple: null | number;
    readonly spentCents: number;
    readonly toDateMultiple: null | number;
}

export function firmColumnsFromSelectValue(value: string): FirmColumns | null {
    const separatorIndex = value.indexOf(':');
    if (separatorIndex === -1) return null;
    const kind = value.slice(0, separatorIndex);
    const id = value.slice(separatorIndex + 1);
    if (kind === (FirmKeyKind.Modeled as string)) {
        const firmId = parseFirmId(id);
        return firmId === undefined ? null : { externalFirmId: null, firmId };
    }
    return kind === (FirmKeyKind.External as string)
        ? { externalFirmId: id, firmId: null }
        : null;
}

export function firmSelectOptions(
    externalFirms: readonly ExternalFirmName[],
): readonly FirmSelectOption[] {
    const modeled = ALL_FIRMS.map((firm) => ({
        label: firm.displayName,
        value: firmKeyId({ firmId: firm.id, kind: FirmKeyKind.Modeled }),
    }));
    const own = externalFirms
        .toSorted((a, b) => compareText(a.name, b.name))
        .map((firm) => ({
            label: firm.name,
            value: firmKeyId({
                externalFirmId: firm.id,
                kind: FirmKeyKind.External,
            }),
        }));
    return [...modeled, ...own];
}

export function nextRoundCardModelOf(
    text: RoundsText,
    accountsText: AccountsText,
    inputs: NextRoundCardInputs,
): NextRoundCardModel | null {
    const { availableCents, ledger, rulebook, runId, today, trades } = inputs;
    const round = mostRecentlyClosedRound(ledger);
    if (round === null) return null;
    const eligibility = nextRoundEligibilityOf(ledger, round);
    if (eligibility === null) return null;

    const cycle = roundCycle(ledger, rulebook.samples);
    const measuredCycleDays =
        cycle.sampleLevel === SampleLevel.Adequate && cycle.cycleDays !== null
            ? cycle.cycleDays.value
            : null;
    const dayBudget =
        measuredCycleDays === null
            ? DEFAULT_MAX_EVAL_DAYS + DEFAULT_FUNDED_HORIZON_DAYS
            : Math.max(1, Math.round(measuredCycleDays));

    const { optionACents, optionBCents } = nextRoundBudgetsCents(
        eligibility,
        availableCents,
    );
    const capacity = rulebook.bankroll.dailyAccountCapacity;
    const measuredRebuyLag = measuredRebuyLagFromStats(
        replacementStats(ledger),
        eligibility.planReference.planSerial,
    );
    const request: NextRoundToolsRequest = {
        dayBudget,
        kind: ToolsRequestKind.NextRound,
        optionA: nextRoundBankrollPolicy(optionACents, capacity),
        optionB: nextRoundBankrollPolicy(optionBCents, capacity),
        runId,
        trials: NEXT_ROUND_TRIALS,
        variant: nextRoundVariantFor(eligibility, rulebook, measuredRebuyLag),
    };

    const scaleGate = scaleGateFromLedger(
        ledger,
        today,
        rulebook.samples,
        trades,
    );

    const realizedPassRate = realizedOutcomes(ledger).perPlan.find(
        (plan) =>
            plan.firmId === eligibility.planReference.firmId &&
            plan.planSerial === eligibility.planReference.planSerial,
    )?.passRate;
    const tooFewPasses =
        realizedPassRate == null
            ? null
            : tooFewForRateText(
                  accountsText,
                  realizedPassRate.n,
                  minRateSamples(SampleKind.EvalAttempts, rulebook.samples),
              );

    return {
        leftOutLabels: eligibility.leftOutLabels,
        measuredCycleDays,
        modeledRr: rulebook.strategy.rr,
        modeledWinrate: rulebook.strategy.winrate,
        planLabel: `${eligibility.firm.displayName} ${usdCentsText(text.format, usdCentsFromDollars(eligibility.plan.accountSize))}`,
        realizedPassRate:
            realizedPassRate == null || tooFewPasses !== null
                ? null
                : { n: realizedPassRate.n, value: realizedPassRate.value },
        rebuyLagNote: [
            ...(tooFewPasses === null
                ? []
                : [
                      text.t('nextRound.endedAttempts', {
                          sample: tooFewPasses,
                      }),
                  ]),
            rebuyLagNoteOf(text, measuredRebuyLag),
        ].join(' '),
        request,
        roundId: eligibility.round.id,
        roundLabel: eligibility.round.label,
        scaleGate,
    };
}

export function nextRoundResultSummaryOf(
    text: RoundsText,
    engineText: EngineText,
    inputs: NextRoundResultInputs,
): NextRoundResultSummary {
    const {
        dayBudget,
        optionABudget,
        optionAResult,
        optionBBudget,
        optionBResult,
        scaleGate,
    } = inputs;
    const optionA = nextRoundOptionSummary(
        text,
        engineText,
        optionAResult,
        dayBudget,
        optionABudget,
        null,
    );
    const optionB = nextRoundOptionSummary(
        text,
        engineText,
        optionBResult,
        dayBudget,
        optionBBudget,
        scaleGateNoteFor(text, scaleGate),
    );
    const recommended =
        scaleGate.status === ScaleGateStatus.Ready &&
        medianMonthlyNetOf(optionBResult, dayBudget) >
            medianMonthlyNetOf(optionAResult, dayBudget)
            ? NextRoundRecommendation.OptionB
            : NextRoundRecommendation.OptionA;
    return {
        assumptionsText: projectionAssumptionsText(
            engineText,
            optionAResult.assumptions,
        ),
        buyingPolicyText: bankrollPolicyText(
            engineText,
            optionAResult.buyingPolicy,
        ),
        optionA,
        optionB,
        recommended,
    };
}

export function roundsPageModel(
    text: RoundsText,
    accountsText: AccountsText,
    ledger: PortfolioLedger,
    sampleThresholds: SampleThresholds,
    roundGapDays: number,
    firms: readonly ExternalFirmName[],
    today: string,
): RoundsPageModel {
    const poolNetValuesDollars = perAttemptNetCents(
        ledger,
        today,
        DEFAULT_REALIZED_HORIZON_DAYS,
    ).map((cents) => cents / 100);
    const result = roundReturns({
        draws: ROUNDS_BOOTSTRAP_DRAWS,
        ledger,
        poolNetValuesDollars,
        sampleThresholds,
        seed: ROUNDS_BOOTSTRAP_SEED,
    });
    const roundedAccountIds = new Set(
        ledger.accounts
            .filter((entry) => entry.row.roundId != null)
            .map((entry) => entry.row.id),
    );
    const candidates = ledger.accounts
        .filter((entry) => !roundedAccountIds.has(entry.row.id))
        .map((entry) => ({
            accountId: entry.row.id,
            firmKey: firmKeyOf(entry.row),
            purchasedOn: entry.row.purchasedOn,
        }));
    return {
        perFirm: result.perFirm.map((row) =>
            roundFirmSummaryRow(
                text,
                accountsText,
                row,
                firms,
                sampleThresholds,
            ),
        ),
        rounds: result.rounds
            .toSorted(
                (a, b) =>
                    compareText(b.openedOn, a.openedOn) ||
                    compareText(a.label, b.label),
            )
            .map((row) =>
                roundRow(
                    text,
                    accountsText,
                    row,
                    firms,
                    result.sampleNote === null
                        ? null
                        : accountsPartText(
                              accountsText,
                              result.sampleNote.message,
                          ),
                ),
            ),
        suggestions: roundSuggestions(candidates, roundGapDays).map((row) =>
            roundSuggestionRow(accountsText, row, firms),
        ),
        unassignedRoundCount: result.unassignedRoundCount,
    };
}

function formatCycleDays(
    { format, t }: RoundsText,
    days: null | number,
): string {
    return days === null
        ? format.notApplicable
        : t('rounds.cycleDays', { count: days, days: format.exact(days) });
}

function formatMultiple(format: LocaleFormat, value: null | number): string {
    return value === null ? format.notApplicable : `${format.fixed(value, 2)}x`;
}

function formatSharePositive(
    { format, t }: RoundsText,
    accountsText: AccountsText,
    estimate: null | SampledEstimate,
    minimum: number,
): string {
    if (estimate === null) return format.notApplicable;
    const tooFew = tooFewForRateText(accountsText, estimate.n, minimum);
    if (tooFew !== null) return tooFew;
    const share = format.percent(estimate.value);
    const sampleSize = String(estimate.n);
    return estimate.interval === null
        ? t('byFirm.sharePositive', { sampleSize, share })
        : t('byFirm.sharePositiveWithInterval', {
              lower: format.percent(estimate.interval.lower),
              sampleSize,
              share,
              upper: format.percent(estimate.interval.upper),
          });
}

function medianMonthlyNetOf(
    result: BankrollTimelineResult,
    dayBudget: number,
): number {
    return dayBudget > 0
        ? (result.finalNetP50 / dayBudget) * TRADING_DAYS_PER_MONTH
        : 0;
}

function mostRecentlyClosedRound(
    ledger: PortfolioLedger,
): LedgerRoundRow | null {
    const closed = ledger.rounds
        .filter((row) => row.status === RoundStatus.Closed)
        .toSorted((a, b) => compareText(b.closedOn ?? '', a.closedOn ?? ''));
    return closed[0] ?? null;
}

function nextRoundBankrollPolicy(
    cents: number,
    capacity: null | number,
): BankrollPolicy {
    return {
        maxConcurrentAccounts: capacity,
        monthlyBudget: null,
        payoutLagDays: 0,
        reinvestFraction: fraction(0),
        roundBudget: null,
        startingBankroll: dollars(cents / CENTS_PER_DOLLAR),
    };
}

function nextRoundBudgetsCents(
    eligibility: NextRoundEligibility,
    availableCents: null | number,
): { readonly optionACents: number; readonly optionBCents: number } {
    const optionACents = eligibility.spendCents;
    const combinedCents = eligibility.spendCents + eligibility.payoutsCents;
    const optionBCents =
        availableCents === null
            ? optionACents
            : Math.min(combinedCents, Math.max(availableCents, 0));
    return { optionACents, optionBCents };
}

function nextRoundEligibilityOf(
    ledger: PortfolioLedger,
    round: LedgerRoundRow,
): NextRoundEligibility | null {
    const resolvedMembers = ledger.resolvedAccounts.filter(
        (entry) => accountRoundId(entry) === round.id,
    );
    const [resolved] = resolvedMembers;
    if (resolved?.plan == null) return null;
    const isSinglePlan = resolvedMembers.every(
        (entry) => entry.plan?.planSerial === resolved.plan?.planSerial,
    );
    if (!isSinglePlan) return null;
    const cash = summarizeCash(
        resolvedMembers.flatMap((entry) => entry.fees),
        resolvedMembers.flatMap((entry) => entry.payouts),
    );
    const checkedIds = new Set(resolvedMembers.map((entry) => entry.row.id));
    const leftOutLabels = ledger
        .membersOfRound(round.id)
        .filter((entry) => !checkedIds.has(entry.row.id))
        .map((entry) => entry.row.label);
    return {
        firm: resolved.plan.firm,
        leftOutLabels,
        payoutsCents: cash.payouts,
        plan: resolved.plan.plan,
        planReference: planReferenceOf(
            resolved.plan.plan,
            normalizedPlanOptIns(resolved.row.optIns),
        ),
        round,
        spendCents: cash.spend,
    };
}

function nextRoundOptionSummary(
    { format }: RoundsText,
    engineText: EngineText,
    result: BankrollTimelineResult,
    dayBudget: number,
    startingBankroll: number,
    scaleGateNote: null | string,
): NextRoundOptionSummary {
    return {
        medianMonthlyNet: usdCentsText(
            format,
            usdCentsFromDollars(medianMonthlyNetOf(result, dayBudget)),
        ),
        nothingBought: nothingBoughtText(engineText, result.buyingPolicy),
        pathRuin: format.simulatedShare(result.pathRuin, result.trials),
        pRoundNetNegative: format.simulatedShare(
            result.pFinalNetNegative,
            result.trials,
        ),
        scaleGateNote,
        startingBankroll: usdCentsText(
            format,
            usdCentsFromDollars(startingBankroll),
        ),
    };
}

function nextRoundVariantFor(
    eligibility: NextRoundEligibility,
    rulebook: RulebookParameters,
    measuredRebuyLag: MeasuredRebuyLag | null,
): BankrollPlanVariantInputs {
    const { policy: builtPolicy } = buildEnginePolicy({
        accountPolicy: findFirm(eligibility.plan.id.firm)?.accountPolicy,
        fundedHorizonDays: DEFAULT_FUNDED_HORIZON_DAYS,
        measuredRebuyLag,
        plan: eligibility.plan,
        positionSizing: null,
        rulebook,
    });
    const policy: EnginePolicy = enginePolicySchema.parse({
        ...builtPolicy,
        payoutRequestOverride: rulebook.payout.requestCents / CENTS_PER_DOLLAR,
    });
    return {
        base: {
            fundedHorizonDays: DEFAULT_FUNDED_HORIZON_DAYS,
            maxEvalDays: DEFAULT_MAX_EVAL_DAYS,
            riskPerTrade: rulebook.funded.riskCents / CENTS_PER_DOLLAR,
            rrRatio: rulebook.strategy.rr,
            seed: ROUNDS_BOOTSTRAP_SEED,
            tradesPerDay: rulebook.funded.tradesPerDayMax,
            trials: NEXT_ROUND_TRIALS,
            winrate: rulebook.strategy.winrate,
        },
        liveTransferHazard: documentedLiveTransferHazard(
            rulebook,
            eligibility.plan.id.firm,
        ),
        plan: eligibility.planReference,
        policy,
    };
}

function normalizedPlanOptIns(raw: Partial<PlanOptIns>): PlanOptIns {
    return {
        takesFundedReset: raw.takesFundedReset === true,
        takesOneTimeEarlyWithdrawal: raw.takesOneTimeEarlyWithdrawal === true,
    };
}

function rebuyLagNoteOf(
    { format, t }: RoundsText,
    measuredRebuyLag: MeasuredRebuyLag | null,
): string {
    return measuredRebuyLag === null
        ? t('nextRound.rebuyLagAssumed')
        : t('nextRound.rebuyLagMeasured', {
              days: format.fixed(measuredRebuyLag.days, 1),
              samples: String(measuredRebuyLag.samples),
          });
}

function roundFirmSummaryRow(
    text: RoundsText,
    accountsText: AccountsText,
    row: RoundFirmSummary,
    firms: readonly ExternalFirmName[],
    sampleThresholds: SampleThresholds,
): RoundFirmSummaryRow {
    const minimum = minRateSamples(SampleKind.ClosedRounds, sampleThresholds);
    return {
        closedRounds: String(row.closedRounds),
        firm: firmKeyLabel(accountsText, row.firmKey, firms),
        key: firmKeyId(row.firmKey),
        max: formatMultiple(text.format, row.max),
        mean: formatMultiple(text.format, row.mean),
        min: formatMultiple(text.format, row.min),
        rounds: String(row.rounds),
        sampleLevel: row.sampleLevel,
        sharePositive: formatSharePositive(
            text,
            accountsText,
            row.sharePositive,
            minimum,
        ),
        sortValues: {
            closedRounds: row.closedRounds,
            max: row.max,
            mean: row.mean,
            min: row.min,
            rounds: row.rounds,
            sharePositive:
                row.sharePositive === null ||
                tooFewForRateText(
                    accountsText,
                    row.sharePositive.n,
                    minimum,
                ) !== null
                    ? null
                    : row.sharePositive.value,
        },
    };
}

function roundRow(
    text: RoundsText,
    accountsText: AccountsText,
    round: RoundReturn,
    firms: readonly ExternalFirmName[],
    sampleNoteText: null | string,
): RoundRow {
    const { format, t } = text;
    const { budget } = round;
    const spent = usdCentsText(format, usdCents(budget.spentCents));
    return {
        budgetPercentUsed:
            budget.budgetCents === null || budget.budgetCents === 0
                ? null
                : Math.min(100, (budget.spentCents / budget.budgetCents) * 100),
        budgetText:
            budget.budgetCents === null
                ? t('rounds.budgetSpent', { spent })
                : t('rounds.budgetOf', {
                      budget: usdCentsText(
                          format,
                          usdCents(budget.budgetCents),
                      ),
                      spent,
                  }),
        closedOn: round.closedOn,
        cycleDays: formatCycleDays(text, round.cycleDays),
        firm:
            round.firmKey === null
                ? format.notApplicable
                : firmKeyLabel(accountsText, round.firmKey, firms),
        id: round.id,
        inProgressText:
            round.openMemberCount === 0
                ? t('rounds.noneInProgress')
                : t('rounds.inProgress', {
                      accounts: String(round.openMemberCount),
                  }),
        label: round.label,
        likeThisEndsNetNegativeClosedForm:
            round.likeThisEndsNetNegativeClosedForm === null
                ? format.notApplicable
                : format.simulatedShare(
                      round.likeThisEndsNetNegativeClosedForm,
                      null,
                  ),
        likeThisEndsNetNegativeModeled:
            round.likeThisEndsNetNegative === null
                ? (sampleNoteText ?? format.notApplicable)
                : t('rounds.likeThis', {
                      attempts: String(round.likeThisEndsNetNegative.attempts),
                      chance: format.simulatedShare(
                          round.likeThisEndsNetNegative.value.value,
                          round.likeThisEndsNetNegative.value.n,
                      ),
                      count: round.likeThisEndsNetNegative.attempts,
                      resamples: String(round.likeThisEndsNetNegative.value.n),
                  }),
        netCents: usdCentsText(format, usdCents(round.netCents)),
        openedOn: round.openedOn,
        openMemberCount: round.openMemberCount,
        ownOutcomeNetNegative: round.ownOutcomeNetNegative,
        payoutsCents: usdCentsText(format, usdCents(round.payoutsCents)),
        realizedMultiple: formatMultiple(
            format,
            round.realizedMultiple?.value ?? null,
        ),
        sortValues: {
            cycleDays: round.cycleDays,
            likeThisEndsNetNegative:
                round.likeThisEndsNetNegative?.value.value ?? null,
            netCents: round.netCents,
            payoutsCents: round.payoutsCents,
            realizedMultiple: round.realizedMultiple?.value ?? null,
            spentCents: budget.spentCents,
            toDateMultiple: round.toDateMultiple,
        },
        status: round.status,
        statusLabel: roundStatusLabel(accountsText, round.status),
        toDateMultiple: formatMultiple(format, round.toDateMultiple),
    };
}

function roundSuggestionRow(
    accountsText: AccountsText,
    suggestion: RoundSuggestion,
    firms: readonly ExternalFirmName[],
): RoundSuggestionRow {
    return {
        earliestPurchase: suggestion.earliestPurchase,
        firm: firmKeyLabel(accountsText, suggestion.firmKey, firms),
        firmValue: firmKeyId(suggestion.firmKey),
        key: `${firmKeyId(suggestion.firmKey)}-${suggestion.earliestPurchase}`,
        label: `${firmKeyLabel(accountsText, suggestion.firmKey, firms)} ${suggestion.earliestPurchase}`,
        latestPurchase: suggestion.latestPurchase,
        memberAccountIds: suggestion.memberAccountIds,
        memberCount: suggestion.memberAccountIds.length,
    };
}

function scaleGateNoteFor(
    { t }: RoundsText,
    scaleGate: ScaleGate,
): null | string {
    switch (scaleGate.status) {
        case ScaleGateStatus.NotEnoughSample:
        case ScaleGateStatus.NotPositiveAfterCost: {
            return t('nextRound.scaleGateNotMet');
        }
        case ScaleGateStatus.Ready: {
            return null;
        }
        case ScaleGateStatus.ThresholdsNotSet: {
            return t('nextRound.thresholdsNotSet');
        }
    }
}
