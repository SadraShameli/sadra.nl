import { type ArgsDef, defineCommand } from 'citty';
import { z } from 'zod';

import { ACCOUNTS_TEXT } from '~/cli/commands/prop/accountsText';
import {
    ENGINE_TEXT,
    englishErrorText,
    failureText,
} from '~/cli/commands/prop/engineText';
import {
    commissionArgument,
    describeStopRule,
    formatCurrencyWithSe,
    formatNumberWithSe,
    monteCarloArguments,
    planArguments,
    planResolver,
    planVariant,
    readNonNegativeInteger,
    readNonNegativeNumber,
    readPlanOptIns,
    readPositiveInteger,
    readPositiveNumber,
} from '~/cli/commands/prop/shared';
import { ui } from '~/cli/ui';
import {
    formatCurrency,
    formatExactPercent,
    formatPercent,
    formatSimulatedShare,
    formatSimulatedShareWithError,
    formatWholeOrCentsCurrency,
} from '~/lib/format';
import { localIsoDate } from '~/lib/localDate';
import {
    type AccountStage,
    describeLifecycleRejection,
    describePlanOptIn,
    isAccountDate,
    offeredPlanOptIns,
    PlanOptIn,
    validateStageForPlan,
} from '~/lib/prop-accounts/core';
import {
    missingSnapshotFields,
    SnapshotField,
    SnapshotFieldRequirement,
    snapshotFieldRules,
} from '~/lib/prop-accounts/snapshots';
import {
    ALL_FIRMS,
    CENTS_PER_DOLLAR,
    dollars,
    type Dollars,
    findFirm,
    type FirmId,
    type InstrumentSymbol,
    PayoutCountTotalTrigger,
    type Plan,
    points,
    rankablePlans,
    TRADING_DAYS_PER_YEAR,
    type TradingFirm,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    type AccountSnapshotInput,
    accountSnapshotInputSchema,
    AccountSubstate,
    type Advice,
    type AdviceProvenance,
    AdviceSource,
    AdviceStalenessKind,
    AdviceStalenessReason,
    assertPlausibleSnapshot,
    assumptionText,
    buildEnginePolicy,
    createSizingAdvisor,
    type DailyPlanCard,
    dailyPlanEndText,
    DailyProfitCapKind,
    DashboardBalanceConvention,
    type DayProgress,
    DEFAULT_MAX_EVAL_DAYS,
    DEFAULT_RULEBOOK,
    DifferenceReason,
    differenceReasonText,
    documentedRuleLabel,
    type DocumentedSizing,
    type EngineOptimum,
    type EngineOptimumRequest,
    type EngineOptimumRunnerResult,
    EvalSizingMode,
    FundedFromStateOptimumResultKind,
    type FundedSweepOptimumResult,
    FundedSweepOptimumResultKind,
    FundedWinnerPolicyKind,
    fundedWinnerRiskAt,
    ImplausibleSnapshotError,
    isPlacementChecked,
    isWindowLimitBinding,
    type LadderEngineOptimumResult,
    LadderEngineOptimumResultKind,
    LadderFractionSource,
    ladderRefusalText,
    type LadderSearchRequest,
    type LedgerLadderRow,
    ledgerRecordedLadderFor,
    liveTriggerCountText,
    liveTriggerLimitsFor,
    minRetainedCushionText,
    nextPayoutEvidenceText,
    type NextPayoutProjection,
    NextPayoutTimingKind,
    nextPayoutTimingOf,
    NO_PENDING_PAYOUT_COUNTS,
    type PayoutAdvice,
    type PayoutBlockReason,
    PayoutBlockReasonKind,
    type PayoutCap,
    PayoutCapKind,
    type PayoutRequestDecision,
    PayoutRequestDecisionKind,
    type PayoutSizeSweepResult,
    PayoutSizeSweepResultKind,
    type PayoutSizeSweepRow,
    type PayoutWait,
    PayoutWaitBasis,
    type PersonalPayoutOverrideResult,
    personalPayoutOverrideWarningText,
    type ReconstructedAccount,
    type RulebookParameters,
    rulebookSchema,
    RuleSource,
    runEngineOptimum,
    RungPlacement,
    rungPlacementOf,
    type SizingAdvisor,
    type SizingAdvisorCreateOptions,
    SizingAssumption,
    SizingConstraint,
    type SizingPlacement,
    SizingStage,
    SnapshotInputField,
    StartBasis,
} from '~/lib/prop-calculator/advisor';
import {
    adviceCoverageOf,
    AdviceCoverageOutcomeKind,
    AdviceCoverageUnsupportedReason,
    dayProgressFromCounts,
    type NextTradeRiskCheckResult,
} from '~/lib/prop-calculator/advisor/actions';
import {
    type DocumentedPolicySpec,
    documentedPolicySpecSchema,
} from '~/lib/prop-calculator/advisor/policy';
import {
    CreditBasis,
    netOfReplacementFee,
    tradeValueSwing,
    type TradeValueSwingOutcome,
    valueGap,
    ValueResultKind,
} from '~/lib/prop-calculator/advisor/value';
import { withRegistryPlanOptIns } from '~/lib/prop-calculator/core/FundedStateValue';
import {
    firmDataProvenance,
    type FirmOpenItem,
    planRulesFingerprint,
} from '~/lib/prop-calculator/describe';
import {
    fundedCandidateLabelSchema,
    fundedCandidateLabelText,
} from '~/lib/prop-calculator/optimize';
import {
    liveTransferNoteSchema,
    liveTransferNoteText,
} from '~/lib/prop-calculator/simulator';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import {
    type AdviseDpArguments,
    adviseDpArguments,
    DpRunMode,
    readDpRequest,
    runDpDatabase,
    runDpWithReporter,
    snapshotDpTarget,
} from './dp';

export enum NextTradeRiskReportKind {
    Checked = 'checked',
    NotRun = 'not-run',
}

export interface AdviseArguments extends AdviseDpArguments {
    'allow-below-hard-rule-2'?: boolean;
    balance?: string;
    commission: string;
    'cumulative-payout'?: string;
    'cycle-best-day'?: string;
    'dashboard-convention': string;
    'dashboard-floor'?: string;
    'early-withdrawal'?: boolean;
    'eval-best-day'?: string;
    'eval-mode': string;
    firm?: FirmId;
    'firm-payouts-since-live'?: string;
    'first-funded-trade-date'?: string;
    'floor-at-last-payout'?: string;
    'funded-reset'?: boolean;
    'funded-resets-used'?: string;
    'highest-eod'?: string;
    'highest-intraday'?: string;
    instrument: InstrumentSymbol;
    json?: boolean;
    'ladder-fractions': string;
    'last-payout-balance'?: string;
    'last-payout-date'?: string;
    'last-traded-date'?: string;
    'live-start-balance'?: string;
    'losses-today'?: string;
    matrix?: boolean;
    payouts?: string;
    'proposed-risk'?: string;
    'qualifying-days'?: string;
    'rebuy-lag-days'?: string;
    'request-size'?: string;
    'retain-cushion'?: string;
    risk?: string;
    rr: string;
    seed: string;
    'snapshot-date'?: string;
    stage?: string;
    'stop-points'?: string;
    suspended?: boolean;
    tpd: string;
    'trading-days'?: string;
    trials: string;
    variant?: string;
    winrate: string;
    'wins-today'?: string;
}

export interface AdviseInputs {
    readonly options: SizingAdvisorCreateOptions;
    readonly plan: Plan;
    readonly snapshot: AccountSnapshotInput;
    readonly stage: SizingStage;
}

const MONEY_FLAG_LABEL: Record<string, string> = {
    balance: 'balance',
    'cumulative-payout': 'cumulative payout',
    'cycle-best-day': 'best day profit this payout cycle',
    'dashboard-floor': 'dashboard floor',
    'eval-best-day': 'best day profit in the evaluation',
    'floor-at-last-payout': 'floor at the last payout',
    'highest-eod': 'highest end-of-day balance',
    'highest-intraday': 'highest intraday balance',
    'last-payout-balance': 'balance at the last payout',
    'live-start-balance': 'live start balance',
};

const SNAPSHOT_FIELD_FLAG: Readonly<Record<SnapshotField, string>> = {
    [SnapshotField.AsOf]: 'snapshot-date',
    [SnapshotField.Balance]: 'balance',
    [SnapshotField.BalanceAtLastPayout]: 'last-payout-balance',
    [SnapshotField.CumulativePayout]: 'cumulative-payout',
    [SnapshotField.CycleBestDayProfit]: 'cycle-best-day',
    [SnapshotField.DashboardFloor]: 'dashboard-floor',
    [SnapshotField.EvalBestDayProfit]: 'eval-best-day',
    [SnapshotField.FloorAtLastPayout]: 'floor-at-last-payout',
    [SnapshotField.HighestEodBalance]: 'highest-eod',
    [SnapshotField.HighestIntradayBalance]: 'highest-intraday',
    [SnapshotField.LastPayoutOn]: 'last-payout-date',
    [SnapshotField.LastTradedOn]: 'last-traded-date',
    [SnapshotField.PayoutsTaken]: 'payouts',
    [SnapshotField.QualifyingDaysSinceLastPayout]: 'qualifying-days',
    [SnapshotField.TradingDays]: 'trading-days',
};

const PLAUSIBILITY_FIELD_FLAG: Readonly<Record<SnapshotInputField, string>> = {
    [SnapshotInputField.AsOf]: 'snapshot-date',
    [SnapshotInputField.Balance]: 'balance',
    [SnapshotInputField.BalanceAtLastPayout]: 'last-payout-balance',
    [SnapshotInputField.CumulativePayout]: 'cumulative-payout',
    [SnapshotInputField.CycleBestDayProfit]: 'cycle-best-day',
    [SnapshotInputField.DashboardConvention]: 'dashboard-convention',
    [SnapshotInputField.DashboardFloor]: 'dashboard-floor',
    [SnapshotInputField.ElapsedDaysSinceAttemptStart]:
        'elapsedDaysSinceAttemptStart',
    [SnapshotInputField.EvalBestDayProfit]: 'eval-best-day',
    [SnapshotInputField.FirstFundedTradeOn]: 'first-funded-trade-date',
    [SnapshotInputField.FloorAtLastPayout]: 'floor-at-last-payout',
    [SnapshotInputField.FundedOn]: 'fundedOn',
    [SnapshotInputField.FundedResetsUsed]: 'funded-resets-used',
    [SnapshotInputField.HighestEodBalance]: 'highest-eod',
    [SnapshotInputField.HighestIntradayBalance]: 'highest-intraday',
    [SnapshotInputField.LastPayoutOn]: 'last-payout-date',
    [SnapshotInputField.LastTradedOn]: 'last-traded-date',
    [SnapshotInputField.LiveStartBalance]: 'live-start-balance',
    [SnapshotInputField.PayoutsTaken]: 'payouts',
    [SnapshotInputField.PendingPayouts]: 'pendingPayouts',
    [SnapshotInputField.PurchasedOn]: 'purchasedOn',
    [SnapshotInputField.QualifyingDaysSinceLastPayout]: 'qualifying-days',
    [SnapshotInputField.Stage]: 'stage',
    [SnapshotInputField.TradingDays]: 'trading-days',
};

export const adviseArguments = {
    ...planArguments,
    ...monteCarloArguments,
    ...commissionArgument,
    ...adviseDpArguments,
    'allow-below-hard-rule-2': {
        default: false,
        description: `Allow a --retain-cushion below ${minRetainedCushionText(ENGINE_TEXT)}`,
        type: 'boolean',
    },
    balance: {
        description: "Current balance, in this account's dashboard convention",
        type: 'string',
    },
    'cumulative-payout': {
        description:
            'What you were paid, after the profit split, not the gross amount debited',
        type: 'string',
    },
    'cycle-best-day': {
        description: 'Best day profit this payout cycle, for consistency rules',
        type: 'string',
    },
    'dashboard-convention': {
        default: DashboardBalanceConvention.Nominal,
        description: 'How the dashboard shows the balance',
        options: Object.values(DashboardBalanceConvention),
        type: 'enum',
    },
    'dashboard-floor': {
        description:
            'The max loss level the firm dashboard shows. When entered, it decides the floor instead of the reconstructed peak',
        type: 'string',
    },
    'early-withdrawal': {
        default: false,
        description:
            'Take the one-time early withdrawal on plans that offer it',
        type: 'boolean',
    },
    'eval-best-day': {
        description: 'Best day profit in the evaluation, for consistency rules',
        type: 'string',
    },
    'eval-mode': {
        default: DEFAULT_RULEBOOK.eval.mode,
        description:
            'How the evaluation is sized: a risk ladder or flat max risk',
        options: Object.values(EvalSizingMode),
        type: 'enum',
    },
    'firm-payouts-since-live': {
        description:
            'Payouts paid across every account you hold at this firm since your latest move live (a whole number). A firm whose verified rule counts payouts across the firm needs it to be enforced; omit it and that rule is reported as not checked. Payouts you have requested but not yet received are never counted by this command, so a request in flight is not added to this number or to the per-account count',
        type: 'string',
    },
    'first-funded-trade-date': {
        description: 'Date of the first funded trade (YYYY-MM-DD)',
        type: 'string',
    },
    'floor-at-last-payout': {
        description:
            'Where the floor locked at the last payout, if it locks on payout',
        type: 'string',
    },
    'funded-reset': {
        default: false,
        description:
            'This account took the funded reset on plans that offer it',
        type: 'boolean',
    },
    'funded-resets-used': {
        description: 'Funded resets already used on this account',
        type: 'string',
    },
    'highest-eod': {
        description: 'The highest end-of-day balance so far',
        type: 'string',
    },
    'highest-intraday': {
        description:
            'The highest balance reached during any session, including open profit',
        type: 'string',
    },
    json: {
        default: false,
        description: 'Print only the JSON advice, no headings or spinner',
        type: 'boolean',
    },
    'ladder-fractions': {
        default: DEFAULT_RULEBOOK.eval.ladderFractionSource,
        description: 'Which derivation the eval ladder fractions come from',
        options: Object.values(LadderFractionSource),
        type: 'enum',
    },
    'last-payout-balance': {
        description: 'Balance at the last payout',
        type: 'string',
    },
    'last-payout-date': {
        description: 'Date of the last payout (YYYY-MM-DD)',
        type: 'string',
    },
    'last-traded-date': {
        description: 'Date this account last traded (YYYY-MM-DD)',
        type: 'string',
    },
    'live-start-balance': {
        description: 'Balance the live account started at',
        type: 'string',
    },
    'losses-today': {
        description:
            'Losing trades already closed today, for the next-trade risk check against --proposed-risk',
        type: 'string',
    },
    matrix: {
        default: false,
        description:
            "Print PT-74's coverage matrix instead of advice: every rankable plan (--firm, or every firm when omitted) at every stage and every AccountSubstate, from a synthetic snapshot, printed as advice (its headline) or a typed unsupported reason. Ignores every snapshot flag",
        type: 'boolean',
    },
    payouts: {
        description: 'Payouts taken so far on this account',
        type: 'string',
    },
    'proposed-risk': {
        description:
            'Check this risk amount for the next trade against the documented rung and --wins-today/--losses-today, printing the verdict and the excess',
        type: 'string',
    },
    'qualifying-days': {
        description: 'Qualifying days since the last payout',
        type: 'string',
    },
    'rebuy-lag-days': {
        description:
            'Measured days an account slot sits empty for every eval attempt. Omit to assume 0 (RebuyLagAssumed)',
        type: 'string',
    },
    'request-size': {
        description:
            'Personal payout-request override, in account currency. Omit to use the rulebook default',
        type: 'string',
    },
    'retain-cushion': {
        description: `Personal minimum cushion to leave on payout, never below the plan's floor or ${minRetainedCushionText(ENGINE_TEXT)} (pass --allow-below-hard-rule-2 to go lower). Omit to use the rulebook default`,
        type: 'string',
    },
    risk: {
        description:
            "Print the EV swing of one trade at this risk, at --rr. A --rr that differs from the documented rule's own reward multiple prints a what-if label, never the headline",
        type: 'string',
    },
    'snapshot-date': {
        description:
            "The snapshot's as-of date (YYYY-MM-DD). Defaults to today",
        type: 'string',
    },
    stage: {
        description: `Account stage: ${Object.values(SizingStage).join(', ')}`,
        options: Object.values(SizingStage),
        type: 'enum',
    },
    suspended: {
        default: false,
        description:
            'The firm has suspended this account: no sizing, daily plan, payout advice or risk check is given, only the reason',
        type: 'boolean',
    },
    tpd: {
        default: '4',
        description: 'Trades per day when using flat risk',
        type: 'string',
    },
    'trading-days': {
        description: 'Trading days so far this stage',
        type: 'string',
    },
    'wins-today': {
        description:
            'Winning trades already closed today, for the next-trade risk check against --proposed-risk',
        type: 'string',
    },
} satisfies ArgsDef;

export interface CheckedNextTradeRiskReport {
    readonly day: DayProgress;
    readonly kind: NextTradeRiskReportKind.Checked;
    readonly proposedRisk: Dollars;
    readonly result: NextTradeRiskCheckResult;
}

export interface NextTradeRiskInputs {
    readonly losses: number;
    readonly proposedRisk: Dollars;
    readonly wins: number;
}

export type NextTradeRiskReport =
    CheckedNextTradeRiskReport | NotRunNextTradeRiskReport;

export interface NotRunNextTradeRiskReport {
    readonly day: DayProgress;
    readonly kind: NextTradeRiskReportKind.NotRun;
    readonly proposedRisk: Dollars;
    readonly reason: string;
}

const adviceHeadlineSchema = z.array(z.enum(RuleSource));

const liveTransferNotesSchema = z.array(liveTransferNoteSchema);

export function adviceJson(
    advice: Advice,
    riskCheck: NextTradeRiskReport | null = null,
): string {
    return JSON.stringify(
        riskCheck === null
            ? advice
            : { ...advice, nextTradeRiskCheck: riskCheck },
        adviceJsonValue,
        2,
    );
}

export function adviceReportLines(
    advice: Advice,
    enteredStopPoints: null | number = null,
    enteredInstrument: InstrumentSymbol | null = null,
    plan: null | Plan = null,
): string[] {
    const lines: string[] = [documentedRuleLabel(ENGINE_TEXT, advice.headline)];
    const openItems =
        plan === null
            ? []
            : firmOpenItemLines(firmDataProvenance(plan.id.firm).openItems);
    if (advice.staleness.kind === AdviceStalenessKind.Stale) {
        return [
            ...lines,
            `Stale as of ${advice.staleness.snapshotAsOf} (${staleReasonWords(advice.staleness.reasons)}): ${staleRemedy(advice.staleness.reasons)}.`,
            provenanceLine(advice.provenance),
            ...openItems,
        ];
    }
    if (advice.documented !== null) {
        const placement =
            enteredStopPoints !== null &&
            enteredInstrument !== null &&
            isPlacementChecked(advice.stage)
                ? {
                      instrument: enteredInstrument,
                      stopPoints: enteredStopPoints,
                  }
                : null;
        lines.push(
            ...documentedSizingLines(
                advice.documented,
                enteredStopPoints,
                placement,
            ),
        );
    }
    if (advice.dailyPlanCard !== null) {
        lines.push(...dailyPlanCardLines(advice.dailyPlanCard));
    }
    if (advice.payoutAdvice !== null) {
        lines.push(...payoutAdviceLines(advice.payoutAdvice));
    }
    lines.push(
        ...engineOptimaLines(
            advice.optima,
            advice.requests,
            advice.dailyPlanCard?.cushion ?? null,
        ),
    );
    if (plan !== null && advice.stage === SizingStage.Eval) {
        const row = ledgerRecordedLadderFor(plan.id.firm, variantKeyOf(plan));
        if (row !== null) lines.push(ledgerLadderLine(row));
    }
    for (const reason of advice.differenceReasons) {
        lines.push(differenceReasonText(ENGINE_TEXT, reason));
    }
    for (const assumption of advice.assumptions) {
        lines.push(assumptionText(ENGINE_TEXT, assumption));
    }
    lines.push(provenanceLine(advice.provenance), ...openItems);
    return lines;
}

export function coverageMatrixLines(firmId: FirmId | undefined): string[] {
    const firms = firmId === undefined ? ALL_FIRMS : [requireFirm(firmId)];
    const today = localIsoDate(new Date());
    return firms.flatMap((firm) => [
        `-- ${firm.id} --`,
        ...rankablePlans(firm.plans, true).flatMap((plan) =>
            Object.values(SizingStage).flatMap((stage) =>
                stage === SizingStage.Eval && plan.isInstantFunded
                    ? coverageLineFor(plan, stage, AccountSubstate.Fresh, today)
                    : Object.values(AccountSubstate).map((substate) =>
                          coverageLineFor(plan, stage, substate, today),
                      ),
            ),
        ),
    ]);
}

export function engineResultsFor(
    advisor: SizingAdvisor,
    plan: Plan,
): EngineOptimumRunnerResult[] {
    return advisor.staleness().kind === AdviceStalenessKind.Stale
        ? []
        : advisor
              .optimumRequests()
              .map((request) => runEngineOptimum(plan, request));
}

function adviceJsonValue(key: string, value: unknown): unknown {
    switch (key) {
        case 'headline': {
            const headline = adviceHeadlineSchema.safeParse(value);
            return headline.success
                ? documentedRuleLabel(ENGINE_TEXT, headline.data)
                : value;
        }
        case 'label': {
            const label = fundedCandidateLabelSchema.safeParse(value);
            return label.success
                ? fundedCandidateLabelText(ENGINE_TEXT, label.data)
                : value;
        }
        case 'notes': {
            const notes = liveTransferNotesSchema.safeParse(value);
            return notes.success
                ? notes.data.map((note) =>
                      liveTransferNoteText(ENGINE_TEXT, note),
                  )
                : value;
        }
        default: {
            return value;
        }
    }
}

const command = defineCommand({
    args: adviseArguments,
    meta: {
        description:
            'Advise sizing for one reconstructed account (--firm, --variant, --stage) from a snapshot: eval ladder, funded flat risk, or live percent of cushion',
        name: 'advise',
    },
    async run(context) {
        let spinner: ReturnType<typeof ui.spinner> | undefined;
        try {
            const dpRequest = readDpRequest(context.args, context.rawArgs);
            if (dpRequest !== null && dpRequest.mode !== DpRunMode.Snapshot) {
                await runDpDatabase(dpRequest);
                return;
            }
            if (context.args.matrix) {
                rejectRiskFlagsWithMatrix(context.args);
                for (const line of coverageMatrixLines(context.args.firm)) {
                    ui.note(line);
                }
                return;
            }
            const isJson = context.args.json;
            if (isJson && context.args.risk !== undefined) {
                throw new Error(
                    '--risk prints the EV swing as text and cannot be combined with --json',
                );
            }
            rejectRiskWithSuspended(context.args);
            const riskInputs = readNextTradeRiskInputs(context.args);
            const { options, plan, snapshot, stage } = readAdviseInputs(
                context.args,
            );
            if (!isJson) {
                spinner = ui.spinner(`${plan.label}: advise`).start();
            }
            const account = AccountReconstruction.rebuild(
                snapshot,
                plan,
                null,
                NO_PENDING_PAYOUT_COUNTS,
                options.rulebook.live.cushionPercent,
            );
            const advisor = createSizingAdvisor(
                account,
                await withCurrentPlanRulesFingerprint(options, plan),
            );
            const advice = advisor.assemble(engineResultsFor(advisor, plan));
            const riskReport =
                riskInputs === null
                    ? null
                    : nextTradeRiskReport(advisor, riskInputs);
            if (isJson) {
                process.stdout.write(`${adviceJson(advice, riskReport)}\n`);
                return;
            }
            spinner?.succeed(plan.label);
            ui.heading(plan.label);
            const enteredStopPoints =
                options.positionSizing?.stopPoints ?? null;
            const reportLines = [
                ...adviceReportLines(
                    advice,
                    enteredStopPoints,
                    options.positionSizing?.instrument ?? null,
                    plan,
                ),
                ...firmPayoutCountLines(plan, stage, options),
            ];
            for (const line of reportLines) {
                ui.note(line);
            }
            if (dpRequest !== null) {
                await runDpWithReporter({
                    budget: dpRequest.budget,
                    settings: dpRequest.settings,
                    sink: null,
                    targets: [
                        snapshotDpTarget({
                            account,
                            documented: advice.documented,
                            label: plan.label,
                            options,
                        }),
                    ],
                });
            }
            const riskRaw = context.args.risk;
            if (riskRaw !== undefined) {
                const risk = readPositiveNumber(riskRaw, 'risk');
                const rr = readPositiveNumber(context.args.rr, 'rr');
                const spec = documentedPolicySpecFor(account, plan, options);
                const outcome = tradeValueSwing(account, spec, { risk, rr });
                const documentedRewardMultiple =
                    advice.documented?.rewardMultiple ?? null;
                const swing = swingLines(
                    outcome,
                    rr,
                    documentedRewardMultiple,
                    plan.retryFee(),
                );
                for (const line of swing) {
                    ui.note(line);
                }
            }
            if (riskReport !== null) {
                for (const line of nextTradeRiskReportLines(riskReport)) {
                    ui.note(line);
                }
            }
        } catch (error) {
            spinner?.fail();
            ui.fail(failureText(error));
            process.exitCode = 1;
        }
    },
});

export default command;

export function nextTradeRiskReport(
    advisor: SizingAdvisor,
    inputs: NextTradeRiskInputs,
): NextTradeRiskReport {
    const day = dayProgressFromCounts(advisor, inputs.wins, inputs.losses);
    const { proposedRisk } = inputs;
    const result = advisor.checkNextTradeRisk(proposedRisk, day);
    if (result === null) {
        return {
            day,
            kind: NextTradeRiskReportKind.NotRun,
            proposedRisk,
            reason: riskCheckNotRunReason(advisor),
        };
    }
    return { day, kind: NextTradeRiskReportKind.Checked, proposedRisk, result };
}

export function nextTradeRiskReportLines(
    report: NextTradeRiskReport,
): string[] {
    switch (report.kind) {
        case NextTradeRiskReportKind.Checked: {
            return nextTradeRiskCheckLines(report.result, report.day);
        }
        case NextTradeRiskReportKind.NotRun: {
            return ['next-trade risk check: not run', report.reason];
        }
    }
}

export function readAdviseInputs(arguments_: AdviseArguments): AdviseInputs {
    const listedPlan = planResolver.resolveOne(arguments_);
    const stage = readStage(arguments_.stage);
    const lifecycleRejection = validateStageForPlan(stage, listedPlan);
    if (lifecycleRejection !== null) {
        throw new Error(
            describeLifecycleRejection(ACCOUNTS_TEXT, lifecycleRejection, {
                facts: listedPlan,
                stage,
            }),
        );
    }
    const optIns = readPlanOptIns(arguments_);
    checkOptIn(
        optIns.takesFundedReset,
        PlanOptIn.FundedReset,
        listedPlan,
        'funded-reset',
    );
    checkOptIn(
        optIns.takesOneTimeEarlyWithdrawal,
        PlanOptIn.OneTimeEarlyWithdrawal,
        listedPlan,
        'early-withdrawal',
    );
    const plan = withRegistryPlanOptIns(listedPlan, optIns);

    const draft = readSnapshotDraft(arguments_, stage);
    checkRequiredSnapshotFields(plan, stage, draft);

    const snapshot = accountSnapshotInputSchema.parse(draft);
    try {
        assertPlausibleSnapshot(plan, snapshot);
    } catch (error) {
        if (!(error instanceof ImplausibleSnapshotError)) throw error;
        throw new Error(
            error.issues
                .map(
                    (issue) =>
                        `--${PLAUSIBILITY_FIELD_FLAG[issue.field]}: ${englishErrorText(issue.message)}`,
                )
                .join(' '),
            { cause: error },
        );
    }

    const rulebook = readRulebook(arguments_);

    const retainCushionRaw = arguments_['retain-cushion'];
    const personalRetainedCushion: Dollars | undefined =
        retainCushionRaw === undefined
            ? undefined
            : dollars(
                  readNonNegativeNumber(retainCushionRaw, 'retain-cushion'),
              );

    const requestSizeRaw = arguments_['request-size'];
    const personalPayoutOverride: Dollars | undefined =
        requestSizeRaw === undefined
            ? undefined
            : dollars(readPositiveNumber(requestSizeRaw, 'request-size'));

    const rebuyLagRaw = arguments_['rebuy-lag-days'];
    const measuredRebuyLag =
        rebuyLagRaw === undefined
            ? undefined
            : {
                  days: readNonNegativeNumber(rebuyLagRaw, 'rebuy-lag-days'),
                  samples: 1,
              };

    const stopPointsRaw = arguments_['stop-points'];
    const positionSizing =
        stopPointsRaw === undefined
            ? undefined
            : {
                  instrument: arguments_.instrument,
                  stopPoints: readPositiveNumber(stopPointsRaw, 'stop-points'),
              };

    const firmPayoutsRaw = arguments_['firm-payouts-since-live'];
    const paidPayoutsSinceLastLiveAccount =
        firmPayoutsRaw === undefined
            ? null
            : readNonNegativeInteger(firmPayoutsRaw, 'firm-payouts-since-live');

    const seed = readPositiveInteger(arguments_.seed, 'seed');
    const trials = readPositiveInteger(arguments_.trials, 'trials');

    const options: SizingAdvisorCreateOptions = {
        accountPolicy: requireFirm(plan.id.firm).accountPolicy,
        ...(measuredRebuyLag !== undefined && { measuredRebuyLag }),
        paidPayoutsSinceLastLiveAccount,
        ...(personalPayoutOverride !== undefined && {
            personalPayoutOverride,
        }),
        ...(personalRetainedCushion !== undefined && {
            personalRetainedCushion,
        }),
        ...(positionSizing !== undefined && { positionSizing }),
        rulebook,
        seed,
        sims: trials,
        snapshotAsOf: snapshot.asOf,
        substate: arguments_.suspended ? AccountSubstate.Suspended : null,
        today: localIsoDate(new Date()),
        trials,
    };

    return { options, plan, snapshot, stage };
}

export function rejectRiskWithSuspended(
    arguments_: Pick<AdviseArguments, 'risk' | 'suspended'>,
): void {
    if (arguments_.suspended && arguments_.risk !== undefined) {
        throw new Error(
            '--risk prints the EV swing at a risk, and a suspended account is not sized, so --risk cannot be combined with --suspended',
        );
    }
}

export function swingLines(
    outcome: TradeValueSwingOutcome,
    rr: number,
    documentedRewardMultiple: null | number,
    replacementFee: number,
): string[] {
    if (outcome.kind === ValueResultKind.NotModeled) {
        return [`EV swing: not modeled (${outcome.reason})`];
    }
    const { afterLoss, afterWin, now } = netOfReplacementFee(
        outcome,
        replacementFee,
    );
    const whatIf =
        documentedRewardMultiple === null || documentedRewardMultiple === rr
            ? ''
            : ` (what-if: differs from the documented 1:${documentedRewardMultiple})`;
    const bustNote = outcome.afterLossBusted
        ? `, a loss busts the account (rebuy lag ${outcome.afterLossRebuyLagDays ?? 0} days, replacement fee ${formatCurrency(replacementFee)} netted off)`
        : '';
    const delta = (to: typeof now) =>
        uncertainCurrency(valueGap(now, to, CreditBasis.CreditFree));
    return [
        `EV swing at 1:${rr}${whatIf}, credit-free, ${ENGINE_TEXT.t('advisor.value.tradeSwing')}: now ${uncertainCurrency(now.creditFree)}, after a win ${uncertainCurrency(afterWin.creditFree)} (${delta(afterWin)}), after a loss ${uncertainCurrency(afterLoss.creditFree)} (${delta(afterLoss)})${bustNote}, win probability ${formatExactPercent(outcome.winProbability)}`,
    ];
}

function checkOptIn(
    isTaken: boolean,
    optIn: PlanOptIn,
    plan: Plan,
    flagName: string,
): void {
    if (!isTaken || offeredPlanOptIns(plan).includes(optIn)) return;
    throw new Error(
        `--${flagName} is not offered on ${plan.label} (${describePlanOptIn(ACCOUNTS_TEXT, optIn)})`,
    );
}

function checkRequiredSnapshotFields(
    plan: Plan,
    stage: AccountStage,
    draft: Record<string, unknown>,
): void {
    const rules = snapshotFieldRules(plan, stage);
    const isFilled = (field: SnapshotField): boolean =>
        draft[snapshotFieldToInputKey(field)] !== undefined;
    const missing = missingSnapshotFields(rules, isFilled);
    if (missing.length > 0) {
        const names = missing.map((field) => {
            const flag = `--${SNAPSHOT_FIELD_FLAG[field.field]}`;
            return field.alternative === null
                ? flag
                : `${flag} (or --${SNAPSHOT_FIELD_FLAG[field.alternative]})`;
        });
        throw new Error(`Missing required flags: ${names.join(', ')}`);
    }
    for (const rule of rules) {
        if (
            rule.requirement !== SnapshotFieldRequirement.Hidden ||
            !isFilled(rule.field)
        ) {
            continue;
        }
        throw new Error(
            `--${SNAPSHOT_FIELD_FLAG[rule.field]} is not used on stage "${stage}"`,
        );
    }
}

const RISK_CHECK_NO_RUNG_REASON =
    'no documented rung applies to this account, so there is nothing to check the proposed risk against';

const STALE_REMEDY_TEXT: Readonly<Record<AdviceStalenessReason, string>> = {
    [AdviceStalenessReason.FundedSnapshotStale]:
        "enter today's balance for fresh rung amounts",
    [AdviceStalenessReason.PlanRulesChanged]:
        'recompute the advice against the current rules',
    [AdviceStalenessReason.SessionSnapshotStale]:
        "enter today's balance for fresh rung amounts",
};

const STALE_REASON_WORDS: Readonly<Record<AdviceStalenessReason, string>> = {
    [AdviceStalenessReason.FundedSnapshotStale]:
        'the funded balance snapshot is older than the review cadence allows',
    [AdviceStalenessReason.PlanRulesChanged]:
        'the plan rules changed since this advice was computed',
    [AdviceStalenessReason.SessionSnapshotStale]:
        'more than one trading session has passed since the last balance entry',
};

const COVERAGE_UNSUPPORTED_REASON_TEXT: Readonly<
    Record<AdviceCoverageUnsupportedReason, string>
> = {
    [AdviceCoverageUnsupportedReason.InstantFundedNoEval]:
        'instant-funded, no eval',
    [AdviceCoverageUnsupportedReason.LiveNotModeled]: 'live not modeled',
    [AdviceCoverageUnsupportedReason.Suspended]: 'suspended',
};

export function firmOpenItemLines(
    openItems: readonly FirmOpenItem[],
): string[] {
    return openItems.length === 0
        ? ['firm data: no open items']
        : openItems.map(
              (item) =>
                  `firm data open item: ${ENGINE_TEXT.t(`describe.firmOpenItem.${item}`)}`,
          );
}

export function firmPayoutCountLines(
    plan: Plan,
    stage: SizingStage,
    options: Pick<
        SizingAdvisorCreateOptions,
        'accountPolicy' | 'paidPayoutsSinceLastLiveAccount'
    >,
): string[] {
    const hasFirmTotalTrigger = (
        options.accountPolicy?.liveTriggersFor(plan) ?? []
    ).some((trigger) => trigger instanceof PayoutCountTotalTrigger);
    if (!hasFirmTotalTrigger || stage !== SizingStage.Funded) return [];
    const count = options.paidPayoutsSinceLastLiveAccount ?? null;
    const { firmTotalCap } = liveTriggerLimitsFor(
        options.accountPolicy,
        plan,
        count,
    );
    if (firmTotalCap === null) {
        return [
            "firm-total live trigger: not verified against the firm's own source, so it is not checked",
        ];
    }
    return [
        count === null
            ? 'firm payouts since the last live account: not entered, so the firm-total live trigger is not checked (pass --firm-payouts-since-live)'
            : `firm payouts since the last live account: ${String(count)} (entered), applied to the firm-total live trigger; a payout you have requested but not yet received is not counted, so a request in flight can leave this count short`,
    ];
}

export function ledgerLadderLine(row: LedgerLadderRow): string {
    const stale = row.stale
        ? ' (stale: the ledger index no longer marks this run current)'
        : '';
    return `ledger-recorded ladder (eval, fastest to funded) [${row.ladder.join(', ')}]: days to funded ${row.daysToFunded.toFixed(1)}, pass rate ${formatPercent(row.passRate)}, cost/funded ${formatCurrency(row.costPerFundedAccount)}; source ${row.provenance.file}, row "${row.provenance.row}", section "${row.provenance.section}"${stale}`;
}

export function nextTradeRiskCheckLines(
    result: NextTradeRiskCheckResult,
    day?: DayProgress,
): string[] {
    const lines = [`next-trade risk check: ${result.verdict}`];
    if (result.documentedRung !== null) {
        lines.push(`documented rung: ${formatCurrency(result.documentedRung)}`);
    }
    if (result.documentedRungPlacement === RungPlacement.BelowOneContract) {
        lines.push(
            `the documented rung ${ENGINE_TEXT.t('advisor.engine.belowOneContract')}`,
        );
    }
    if (result.stopReason !== null) {
        lines.push(
            'the documented plan is to stop for today, so no risk is within the plan',
            ENGINE_TEXT.t(`advisor.sizing.dayStopReason.${result.stopReason}`),
        );
    }
    if (result.dpRisk !== null) {
        lines.push(`DP risk: ${formatCurrency(result.dpRisk)}`);
    }
    if (result.excessCents > 0) {
        lines.push(
            `excess above the cap: ${formatCurrency(result.excessCents / CENTS_PER_DOLLAR)}`,
        );
    }
    if (result.payoutEligibleAboveRung) {
        lines.push(
            'this account is already payout-eligible; the excess risk is not needed to stay eligible',
        );
    }
    if (day !== undefined && (day.wins > 0 || day.losses > 0)) {
        lines.push(
            ENGINE_TEXT.t(
                `advisor.assumption.sizing.${SizingAssumption.RungsAssumeEarlierLosses}`,
            ),
            ENGINE_TEXT.t(
                `advisor.assumption.sizing.${SizingAssumption.WinsAddNoLossRoom}`,
            ),
        );
    }
    return lines;
}

export function readNextTradeRiskInputs(
    arguments_: Pick<
        AdviseArguments,
        'losses-today' | 'proposed-risk' | 'wins-today'
    >,
): NextTradeRiskInputs | null {
    const proposedRiskRaw = arguments_['proposed-risk'];
    if (proposedRiskRaw === undefined) {
        const orphans = (['wins-today', 'losses-today'] as const).filter(
            (flag) => arguments_[flag] !== undefined,
        );
        if (orphans.length > 0) {
            throw new Error(
                `${orphans.map((flag) => `--${flag}`).join(' and ')} only feed the next-trade risk check: add --proposed-risk`,
            );
        }
        return null;
    }
    return {
        losses: readNonNegativeInteger(
            arguments_['losses-today'] ?? '0',
            'losses-today',
        ),
        proposedRisk: dollars(
            readPositiveNumber(proposedRiskRaw, 'proposed-risk'),
        ),
        wins: readNonNegativeInteger(
            arguments_['wins-today'] ?? '0',
            'wins-today',
        ),
    };
}

export function readSignedNumber(raw: string, name: string): number {
    const trimmed = raw.trim();
    if (trimmed.length === 0) {
        throw new Error(`--${name} must be a number, got "${raw}"`);
    }
    const parsed = z.coerce.number().safeParse(trimmed);
    if (!parsed.success) {
        throw new Error(`--${name} must be a number, got "${raw}"`);
    }
    return parsed.data;
}

function coverageLineFor(
    plan: Plan,
    stage: SizingStage,
    substate: AccountSubstate,
    today: string,
): string {
    const label = `${plan.label} x ${stage} x ${substate}`;
    const outcome = adviceCoverageOf(plan, stage, substate, today);
    return outcome.kind === AdviceCoverageOutcomeKind.Advice
        ? `${label}: advice (${documentedRuleLabel(ENGINE_TEXT, outcome.advice.headline)})`
        : `${label}: unsupported (${COVERAGE_UNSUPPORTED_REASON_TEXT[outcome.reason]})`;
}

function dailyPlanCardLines(card: DailyPlanCard): string[] {
    const lines = [
        ...(isWindowLimitBinding(card) ? [windowRuleLine(card)] : []),
        `daily loss cap: ${formatCurrency(card.dailyLossCap.amount, 2)} (${ENGINE_TEXT.t(`advisor.sizing.constraint.${card.dailyLossCap.constraint}`)})`,
    ];
    if (card.dailyLossRoom !== null) {
        lines.push(
            `daily loss room at the start of the day: ${formatCurrency(card.dailyLossRoom, 2)}`,
        );
    }
    if (card.profitCeiling !== null) {
        lines.push(
            `profit ceiling today: ${formatCurrency(card.profitCeiling.amount, 2)} (${ENGINE_TEXT.t(`advisor.sizing.constraint.${card.profitCeiling.constraint}`)})`,
        );
    }
    if (card.dailyProfitCeiling?.constraint === SizingConstraint.PersonalCap) {
        lines.push(
            `personal daily profit cap: ${formatCurrency(card.dailyProfitCeiling.amount, 2)}`,
        );
    }
    if (card.consistencyNote !== null) {
        lines.push(
            ENGINE_TEXT.t(
                `advisor.sizing.consistencyCeilingNote.${card.consistencyNote}`,
            ),
        );
    }
    lines.push(dailyPlanEndText(ENGINE_TEXT, card));
    return lines;
}

function documentedPolicySpecFor(
    account: ReconstructedAccount,
    plan: Plan,
    options: SizingAdvisorCreateOptions,
): DocumentedPolicySpec {
    const { policy } = buildEnginePolicy({
        fundedHorizonDays: TRADING_DAYS_PER_YEAR,
        measuredRebuyLag: options.measuredRebuyLag ?? null,
        plan,
        positionSizing:
            options.positionSizing === undefined ||
            options.positionSizing === null
                ? null
                : {
                      instrument: options.positionSizing.instrument,
                      stopPoints: points(options.positionSizing.stopPoints),
                  },
        rulebook: options.rulebook,
    });
    return documentedPolicySpecSchema.parse({
        enginePolicy: policy,
        rulebook: options.rulebook,
        run: {
            maxEvalDays: DEFAULT_MAX_EVAL_DAYS,
            seed: options.seed ?? 42,
            trials: options.trials ?? 1,
        },
    });
}

function documentedSizingLines(
    sizing: DocumentedSizing,
    enteredStopPoints: null | number,
    placement: null | SizingPlacement = null,
): string[] {
    const lines: string[] = [
        `provenance: ${sizing.provenance}, reward multiple ${sizing.rewardMultiple}, stop ${describeStopRule(sizing.stopRule)}`,
    ];
    let rungIndex = 0;
    for (const rung of sizing.rungs) {
        rungIndex += 1;
        const capped =
            rung.cappedBy.length === 0
                ? ''
                : ` (${rung.cappedBy.map((constraint) => ENGINE_TEXT.t(`advisor.sizing.constraint.${constraint}`)).join(' ')})`;
        const unplaced =
            rungPlacementOf(rung.risk, placement) ===
            RungPlacement.BelowOneContract
                ? ` ${ENGINE_TEXT.t('advisor.engine.belowOneContract')}`
                : '';
        lines.push(
            `rung ${rungIndex}: risk ${formatCurrency(rung.risk)}, TP ${formatCurrency(rung.takeProfit)}, running loss ${formatCurrency(rung.runningLossBefore)} -> ${formatCurrency(rung.runningLossAfter)}${capped}${unplaced}`,
        );
    }
    if (sizing.dailyProfitCap !== null) {
        lines.push(
            sizing.dailyProfitCap.kind === DailyProfitCapKind.HardCeiling
                ? `daily profit ceiling: ${formatCurrency(sizing.dailyProfitCap.ceiling)}`
                : `daily stop trigger: ${formatCurrency(sizing.dailyProfitCap.stopAfter)}`,
        );
    }
    if (
        sizing.minStopPointsAtCap !== null &&
        (enteredStopPoints === null ||
            sizing.minStopPointsAtCap > enteredStopPoints)
    ) {
        lines.push(
            `minimum stop to stay at the contract cap: ${sizing.minStopPointsAtCap} pts`,
        );
    }
    for (const assumption of sizing.assumptions) {
        lines.push(ENGINE_TEXT.t(`advisor.assumption.sizing.${assumption}`));
    }
    return lines;
}

function engineOptimaLines(
    results: readonly EngineOptimumRunnerResult[],
    requests: readonly EngineOptimumRequest[],
    cushion: null | number,
): string[] {
    return results.flatMap((result): string[] => {
        switch (result.source) {
            case AdviceSource.FundedSweepFresh: {
                return fundedSweepLines(
                    'fresh funded sweep',
                    result.sweep,
                    cushion,
                );
            }
            case AdviceSource.FundedSweepFromState: {
                if (
                    result.sweep.kind ===
                    FundedFromStateOptimumResultKind.NoCandidates
                ) {
                    return [
                        `from-state funded sweep: no candidates (${result.sweep.refusal.kind})`,
                    ];
                }
                const { optimum } = result.sweep;
                return [
                    `from-state funded sweep: ${fundedWinnerText(optimum, cushion)}, from-state expected cash ${formatCurrencyWithSe(optimum.fromStateExpectedCash, optimum.fromStateExpectedCashStandardError)}, ex-credit ${formatCurrencyWithSe(optimum.fromStateExpectedRealizedCash, optimum.fromStateExpectedRealizedCashStandardError)}, survivors ${optimum.survivors}`,
                ];
            }
            case AdviceSource.LadderSearchFresh:
            case AdviceSource.LadderSearchFromState: {
                return ladderSearchLines(
                    result,
                    requests.find(
                        (request): request is LadderSearchRequest =>
                            request.source === result.source,
                    ),
                );
            }
            case AdviceSource.NextPayoutProjection: {
                return [nextPayoutProjectionLine(result.projection)];
            }
            case AdviceSource.PayoutSizeSweep: {
                return payoutSizeSweepLines(result.sweep);
            }
        }
    });
}

function fundedSweepLines(
    label: string,
    sweep: FundedSweepOptimumResult,
    cushion: null | number,
): string[] {
    if (sweep.kind === FundedSweepOptimumResultKind.NoCandidates) {
        return [`${label}: no candidates (${sweep.refusal.kind})`];
    }
    const { optimum } = sweep;
    return [
        `${label}: ${fundedWinnerText(optimum, cushion)}, monthly net ${formatCurrencyWithSe(optimum.expectedMonthlyNet, optimum.expectedMonthlyNetStandardError)}, monthly ex-credit ${formatCurrencyWithSe(optimum.expectedMonthlyRealizedNet, optimum.expectedMonthlyRealizedNetStandardError)}, survivors ${optimum.survivors}`,
    ];
}

function fundedWinnerText(
    optimum: Pick<EngineOptimum, 'label' | 'policy'>,
    cushion: null | number,
): string {
    const label = fundedCandidateLabelText(ENGINE_TEXT, optimum.label);
    return cushion !== null &&
        optimum.policy.kind === FundedWinnerPolicyKind.PercentOfCushion
        ? `${label} = ${formatCurrency(fundedWinnerRiskAt(optimum.policy, cushion), 2)} at your cushion of ${formatCurrency(cushion, 2)}`
        : label;
}

function ladderGridLine(request: LadderSearchRequest): string {
    const { grid, maxGridSize } = request;
    const cap =
        maxGridSize === undefined
            ? ''
            : `, at most ${maxGridSize.toLocaleString('en-US')} ladders`;
    return `ladder grid: ${formatCurrency(grid.lo)} to ${formatCurrency(grid.max)} in steps of ${formatCurrency(grid.step)}, ${grid.slots} slots${cap}`;
}

function ladderSearchLines(
    result: LadderEngineOptimumResult,
    request: LadderSearchRequest | undefined,
): string[] {
    const { source } = result;
    if (result.kind === LadderEngineOptimumResultKind.Refused) {
        return [`${source}: ${ladderRefusalText(ENGINE_TEXT, result.refusal)}`];
    }
    const { ladder } = result;
    const summary = `${source}: ${ladder.laddersScored} ladders scored, ${ladder.frontier.length} on the frontier`;
    const gridLines = request === undefined ? [] : [ladderGridLine(request)];
    const winner = ladder.bySpeed[0];
    if (winner === undefined) return [summary, ...gridLines];
    return [
        summary,
        ...gridLines,
        `  fastest-to-funded ladder (eval-stage proxy for MonthlyNet under the documented maximum eval risk) [${winner.ladder.join(', ')}]: days to funded ${formatNumberWithSe(winner.expectedDaysToFunded, winner.expectedDaysToFundedStandardError, 1)}, pass rate ${formatSimulatedShareWithError(winner.passRate, winner.passRateStandardError, winner.trials)}, cost/funded ${formatCurrencyWithSe(winner.costPerFunded, winner.costPerFundedStandardError)}`,
    ];
}

function limitsWithdrawableText(isLimiting: boolean): string {
    return isLimiting ? ', limits the withdrawable' : '';
}

function nextPayoutProjectionLine(projection: NextPayoutProjection): string {
    const timing = `next payout projection: ${nextPayoutTimingText(projection)}`;
    const evidence = nextPayoutEvidenceText(ENGINE_TEXT, projection);
    if (
        nextPayoutTimingOf(projection).kind ===
        NextPayoutTimingKind.AlreadyEligible
    ) {
        return `${timing}, ${evidence}`;
    }
    const probabilityText =
        projection.accountLostBeforeFirstPayoutProbability === null
            ? 'n/a'
            : formatSimulatedShare(
                  projection.accountLostBeforeFirstPayoutProbability,
                  projection.trials,
              );
    return `${timing}, account lost before first payout ${probabilityText}, ${evidence}`;
}

function nextPayoutTimingText(projection: NextPayoutProjection): string {
    const timing = nextPayoutTimingOf(projection);
    switch (timing.kind) {
        case NextPayoutTimingKind.AlreadyEligible: {
            return ENGINE_TEXT.t(
                'advisor.nextPayout.eligibleNow',
            ).toLowerCase();
        }
        case NextPayoutTimingKind.InDays: {
            return `${timing.calendarDays.value.toFixed(1)} calendar days ${ENGINE_TEXT.t('advisor.nextPayout.amongPaying')}`;
        }
        case NextPayoutTimingKind.NeedsNewSnapshot: {
            return ENGINE_TEXT.t('advisor.nextPayout.payoutAfterSnapshot');
        }
        case NextPayoutTimingKind.NoTrialPaid: {
            return ENGINE_TEXT.t(
                'advisor.nextPayout.noTrialPaid',
            ).toLowerCase();
        }
    }
}

function payoutAdviceLines(advice: PayoutAdvice): string[] {
    const lines = payoutDecisionLines(advice.documented);
    if (advice.ruleCappedWithdrawable !== null) {
        lines.push(
            `rule-capped withdrawable: ${formatCurrency(advice.ruleCappedWithdrawable, 2)}`,
        );
    }
    for (const cap of advice.caps) {
        lines.push(payoutCapLine(cap));
    }
    if (advice.engineHorizonCredit !== null) {
        lines.push(
            `engine horizon credit: ${formatCurrency(advice.engineHorizonCredit, 2)}`,
        );
    }
    if (advice.netAfterSplit !== null) {
        lines.push(
            `net after the payout split: ${formatCurrency(advice.netAfterSplit, 2)}`,
        );
    }
    return lines;
}

function payoutBlockReasonLines(reason: PayoutBlockReason): string[] {
    switch (reason.kind) {
        case PayoutBlockReasonKind.Gate: {
            return [`payout: not eligible (${reason.gate})`];
        }
        case PayoutBlockReasonKind.PayoutPending: {
            return [
                `payout: not eligible (${ENGINE_TEXT.t('advisor.nextPayout.payoutAfterSnapshot')})`,
            ];
        }
        case PayoutBlockReasonKind.WouldTriggerLive: {
            return [
                `payout: not eligible (would trigger a live-account transition: ${liveTriggerCountText(ENGINE_TEXT, reason.trigger)})`,
            ];
        }
    }
}

function payoutCapLine(cap: PayoutCap): string {
    switch (cap.kind) {
        case PayoutCapKind.BalanceShare: {
            return `payout cap: ${formatPercent(cap.share)} of the account profit, ${formatCurrency(cap.amount, 2)}${limitsWithdrawableText(cap.limitsWithdrawable)}`;
        }
        case PayoutCapKind.RemainingPayouts: {
            return `payouts left before the lifetime cap: ${cap.remaining}`;
        }
        case PayoutCapKind.RequestCap: {
            return `payout cap: ${formatCurrency(cap.amount, 2)} per request${limitsWithdrawableText(cap.limitsWithdrawable)}`;
        }
    }
}

function payoutDecisionLines(decision: PayoutRequestDecision): string[] {
    switch (decision.kind) {
        case PayoutRequestDecisionKind.NotEligible: {
            return payoutBlockReasonLines(decision.reason);
        }
        case PayoutRequestDecisionKind.Request: {
            const lines = [
                `payout: request ${formatCurrency(decision.requestAmount, 2)}, retained cushion ${formatCurrency(decision.retainedCushion, 2)} (${ENGINE_TEXT.t(`advisor.sizing.retainedCushionBasis.${decision.retainedCushionBasis}`)})`,
            ];
            if (decision.notice !== null) {
                lines.push(
                    `firm minimum ${formatCurrency(decision.notice.minimumRequestAmount)} is above your ${formatCurrency(decision.notice.requestedAmount)} request`,
                );
            }
            return lines;
        }
        case PayoutRequestDecisionKind.Unreachable: {
            return ['payout: unreachable from this state'];
        }
        case PayoutRequestDecisionKind.Wait: {
            return [payoutWaitLine(decision.wait)];
        }
    }
}

function payoutSizeSweepLines(sweep: PayoutSizeSweepResult): string[] {
    if (sweep.kind === PayoutSizeSweepResultKind.NoOptimum) {
        return [`payout-size sweep: ${sweep.issue}`];
    }
    const { optimum } = sweep;
    const { winner } = optimum;
    const lines = [
        `payout-size sweep: ${formatCurrency(winner.requestSize)} requested, credit-sensitive ${String(optimum.creditSensitive)}, ${payoutSweepRowFigures(winner)}`,
    ];
    if (optimum.personalOverride !== null) {
        lines.push(...personalPayoutOverrideLines(optimum.personalOverride));
    }
    return lines;
}

function payoutSweepRowFigures(row: PayoutSizeSweepRow): string {
    const bust = `bust rate ${formatSimulatedShareWithError(row.out.fundedBustProbability, row.out.estimates.fundedBustProbability.standardError, row.out.netValues.length)}`;
    if (row.kind === StartBasis.Fresh) {
        const { estimates, expectedMonthlyNet, expectedMonthlyRealizedNet } =
            row.out;
        return [
            `monthly net ${formatCurrencyWithSe(expectedMonthlyNet, estimates.expectedMonthlyNet.standardError)}`,
            `monthly ex-credit ${formatCurrencyWithSe(expectedMonthlyRealizedNet, estimates.expectedMonthlyRealizedNet.standardError)}`,
            bust,
        ].join(', ');
    }
    const { estimates, fromStateExpectedCash, fromStateExpectedRealizedCash } =
        row.out;
    return [
        `expected cash from here ${formatCurrencyWithSe(fromStateExpectedCash, estimates.fromStateExpectedCash.standardError)}`,
        `ex-credit ${formatCurrencyWithSe(fromStateExpectedRealizedCash, estimates.fromStateExpectedRealizedCash.standardError)}`,
        bust,
    ].join(', ');
}

function payoutWaitLine(wait: PayoutWait): string {
    switch (wait.basis) {
        case PayoutWaitBasis.CalendarDays: {
            return `wait: ${wait.daysStillNeeded} calendar days`;
        }
        case PayoutWaitBasis.NoClosedForm: {
            return 'wait: not computable in closed form';
        }
        case PayoutWaitBasis.Profit: {
            const amount = formatWholeOrCentsCurrency(wait.profitStillNeeded);
            return wait.largestDayProfit === undefined
                ? `wait: ${amount} more profit`
                : `wait: ${amount} more profit, at most ${formatWholeOrCentsCurrency(wait.largestDayProfit)} on one day`;
        }
        case PayoutWaitBasis.QualifyingDays: {
            return `wait: ${wait.daysStillNeeded} qualifying days`;
        }
    }
}

function personalPayoutOverrideLines(
    override: PersonalPayoutOverrideResult,
): string[] {
    const lines = [
        `payout-size sweep personal override: ${formatCurrency(override.row.requestSize)} requested, ${payoutSweepRowFigures(override.row)}`,
    ];
    if (override.warning !== null) {
        lines.push(
            personalPayoutOverrideWarningText(ENGINE_TEXT, override.warning),
        );
    }
    return lines;
}

function provenanceLine(provenance: AdviceProvenance): string {
    const parts = [
        `source ${provenance.source}`,
        ENGINE_TEXT.t(`advisor.objective.text.${provenance.objective}`),
        `start ${provenance.startBasis}`,
        `snapshot ${provenance.snapshotDate}`,
        `computed ${provenance.computedAt}`,
    ];
    if (provenance.firmDataDate !== null) {
        parts.push(`firm data verified ${provenance.firmDataDate}`);
    }
    if (provenance.planRulesFingerprint !== null) {
        parts.push(`plan rules fingerprint ${provenance.planRulesFingerprint}`);
    }
    if (provenance.seed !== null) parts.push(`seed ${provenance.seed}`);
    if (provenance.trials !== null) parts.push(`trials ${provenance.trials}`);
    if (provenance.solverVersion !== null) {
        parts.push(`solver ${provenance.solverVersion}`);
    }
    return `provenance: ${parts.join(', ')}`;
}

function readDate(raw: string | undefined, name: string): string | undefined {
    if (raw === undefined) return undefined;
    if (!isAccountDate(raw)) {
        throw new Error(`--${name} must be a date (YYYY-MM-DD), got "${raw}"`);
    }
    return raw;
}

function readRulebook(arguments_: AdviseArguments): RulebookParameters {
    const requestSizeRaw = arguments_['request-size'];
    const retainCushionRaw = arguments_['retain-cushion'];
    const candidate: RulebookParameters = {
        ...DEFAULT_RULEBOOK,
        eval: {
            ...DEFAULT_RULEBOOK.eval,
            ladderFractionSource: z
                .enum(LadderFractionSource)
                .parse(arguments_['ladder-fractions']),
            mode: z.enum(EvalSizingMode).parse(arguments_['eval-mode']),
        },
        payout: {
            ...DEFAULT_RULEBOOK.payout,
            allowBelowHardRule2: arguments_['allow-below-hard-rule-2'] ?? false,
            requestCents:
                requestSizeRaw === undefined
                    ? DEFAULT_RULEBOOK.payout.requestCents
                    : Math.round(
                          readPositiveNumber(requestSizeRaw, 'request-size') *
                              CENTS_PER_DOLLAR,
                      ),
            retainedCushionCents:
                retainCushionRaw === undefined
                    ? DEFAULT_RULEBOOK.payout.retainedCushionCents
                    : Math.round(
                          readNonNegativeNumber(
                              retainCushionRaw,
                              'retain-cushion',
                          ) * CENTS_PER_DOLLAR,
                      ),
        },
        strategy: {
            rr: readPositiveNumber(arguments_.rr, 'rr'),
            tradesPerDayMax: readPositiveInteger(arguments_.tpd, 'tpd'),
            winrate: readNonNegativeNumber(arguments_.winrate, 'winrate'),
        },
    };
    const parsed = rulebookSchema.safeParse(candidate);
    if (!parsed.success) {
        const [issue] = parsed.error.issues;
        throw new Error(
            englishErrorText(issue?.message ?? 'Invalid rulebook overrides'),
        );
    }
    return parsed.data;
}

function readSnapshotDraft(
    arguments_: AdviseArguments,
    stage: SizingStage,
): Record<string, unknown> {
    const draft: Record<string, unknown> = {
        asOf:
            arguments_['snapshot-date'] === undefined
                ? localIsoDate(new Date())
                : readDate(arguments_['snapshot-date'], 'snapshot-date'),
        dashboardConvention: z
            .enum(DashboardBalanceConvention)
            .parse(arguments_['dashboard-convention']),
        stage,
    };
    setSigned(draft, 'balance', arguments_.balance);
    setSigned(draft, 'balanceAtLastPayout', arguments_['last-payout-balance']);
    setSigned(draft, 'dashboardFloor', arguments_['dashboard-floor']);
    setSigned(draft, 'highestEodBalance', arguments_['highest-eod']);
    setSigned(draft, 'highestIntradayBalance', arguments_['highest-intraday']);
    setSigned(draft, 'floorAtLastPayout', arguments_['floor-at-last-payout']);
    setNonNegative(draft, 'cumulativePayout', arguments_['cumulative-payout']);
    setNonNegative(draft, 'cycleBestDayProfit', arguments_['cycle-best-day']);
    setNonNegative(draft, 'evalBestDayProfit', arguments_['eval-best-day']);
    setNonNegative(draft, 'liveStartBalance', arguments_['live-start-balance']);
    setCount(draft, 'payoutsTaken', arguments_.payouts);
    setCount(draft, 'tradingDays', arguments_['trading-days']);
    setCount(
        draft,
        'qualifyingDaysSinceLastPayout',
        arguments_['qualifying-days'],
    );
    setCount(draft, 'fundedResetsUsed', arguments_['funded-resets-used']);
    const lastPayoutOn = readDate(
        arguments_['last-payout-date'],
        'last-payout-date',
    );
    if (lastPayoutOn !== undefined) draft.lastPayoutOn = lastPayoutOn;
    const lastTradedOn = readDate(
        arguments_['last-traded-date'],
        'last-traded-date',
    );
    if (lastTradedOn !== undefined) draft.lastTradedOn = lastTradedOn;
    const firstFundedTradeOn = readDate(
        arguments_['first-funded-trade-date'],
        'first-funded-trade-date',
    );
    if (firstFundedTradeOn !== undefined) {
        draft.firstFundedTradeOn = firstFundedTradeOn;
    }
    return draft;
}

function readStage(raw: string | undefined): SizingStage {
    if (raw === undefined) {
        throw new Error(
            `--stage is required (${Object.values(SizingStage).join(', ')})`,
        );
    }
    const parsed = z.enum(SizingStage).safeParse(raw);
    if (!parsed.success) {
        throw new Error(
            `--stage must be one of ${Object.values(SizingStage).join(', ')}, got "${raw}"`,
        );
    }
    return parsed.data;
}

function rejectRiskFlagsWithMatrix(
    arguments_: Pick<
        AdviseArguments,
        'losses-today' | 'proposed-risk' | 'risk' | 'wins-today'
    >,
): void {
    const ignored = (
        ['proposed-risk', 'wins-today', 'losses-today', 'risk'] as const
    ).filter((flag) => arguments_[flag] !== undefined);
    if (ignored.length > 0) {
        throw new Error(
            `--matrix prints the coverage matrix from synthetic snapshots and cannot be combined with ${ignored.map((flag) => `--${flag}`).join(' or ')}`,
        );
    }
}

function requireFirm(firmId: FirmId): TradingFirm {
    const firm = findFirm(firmId);
    if (!firm) throw new Error(`Firm "${firmId}" is not registered.`);
    return firm;
}

function riskCheckNotRunReason(advisor: SizingAdvisor): string {
    if (advisor.isSuspended()) {
        return differenceReasonText(ENGINE_TEXT, {
            kind: DifferenceReason.Suspended,
        });
    }
    const staleness = advisor.staleness();
    return staleness.kind === AdviceStalenessKind.Stale
        ? `the advice is stale as of ${staleness.snapshotAsOf} (${staleReasonWords(staleness.reasons)}), so there is no documented rung to check against: ${staleRemedy(staleness.reasons)}`
        : RISK_CHECK_NO_RUNG_REASON;
}

function setCount(
    draft: Record<string, unknown>,
    key: string,
    raw: string | undefined,
): void {
    if (raw === undefined) return;
    draft[key] = readNonNegativeNumber(raw, key);
}

function setNonNegative(
    draft: Record<string, unknown>,
    key: string,
    raw: string | undefined,
): void {
    if (raw === undefined) return;
    draft[key] = readNonNegativeNumber(raw, key);
}

function setSigned(
    draft: Record<string, unknown>,
    key: string,
    raw: string | undefined,
): void {
    if (raw === undefined) return;
    draft[key] = readSignedNumber(raw, MONEY_FLAG_LABEL[key] ?? key);
}

function snapshotFieldToInputKey(field: SnapshotField): string {
    switch (field) {
        case SnapshotField.AsOf: {
            return 'asOf';
        }
        case SnapshotField.Balance: {
            return 'balance';
        }
        case SnapshotField.BalanceAtLastPayout: {
            return 'balanceAtLastPayout';
        }
        case SnapshotField.CumulativePayout: {
            return 'cumulativePayout';
        }
        case SnapshotField.CycleBestDayProfit: {
            return 'cycleBestDayProfit';
        }
        case SnapshotField.DashboardFloor: {
            return 'dashboardFloor';
        }
        case SnapshotField.EvalBestDayProfit: {
            return 'evalBestDayProfit';
        }
        case SnapshotField.FloorAtLastPayout: {
            return 'floorAtLastPayout';
        }
        case SnapshotField.HighestEodBalance: {
            return 'highestEodBalance';
        }
        case SnapshotField.HighestIntradayBalance: {
            return 'highestIntradayBalance';
        }
        case SnapshotField.LastPayoutOn: {
            return 'lastPayoutOn';
        }
        case SnapshotField.LastTradedOn: {
            return 'lastTradedOn';
        }
        case SnapshotField.PayoutsTaken: {
            return 'payoutsTaken';
        }
        case SnapshotField.QualifyingDaysSinceLastPayout: {
            return 'qualifyingDaysSinceLastPayout';
        }
        case SnapshotField.TradingDays: {
            return 'tradingDays';
        }
    }
}

function staleReasonWords(reasons: readonly AdviceStalenessReason[]): string {
    return reasons.map((reason) => STALE_REASON_WORDS[reason]).join('; ');
}

function staleRemedy(reasons: readonly AdviceStalenessReason[]): string {
    return [
        ...new Set(reasons.map((reason) => STALE_REMEDY_TEXT[reason])),
    ].join('; ');
}

function uncertainCurrency(value: UncertainValue): string {
    return value.standardError === null
        ? formatCurrency(value.value)
        : `${formatCurrency(value.value)} (SE ${formatCurrency(value.standardError)})`;
}

function variantKeyOf(plan: Plan): null | string {
    const variant = planVariant(plan);
    return variant === '' ? null : variant;
}

function windowRuleLine({
    maxTradesPerWindow,
}: Pick<DailyPlanCard, 'maxTradesPerWindow'>): string {
    return maxTradesPerWindow === 1
        ? 'window rule: one trade per window'
        : `window rule: ${maxTradesPerWindow} trades per window`;
}

async function withCurrentPlanRulesFingerprint(
    options: SizingAdvisorCreateOptions,
    plan: Plan,
): Promise<SizingAdvisorCreateOptions> {
    return {
        ...options,
        planRulesFingerprint: {
            atAdvice: null,
            current: await planRulesFingerprint(plan),
        },
    };
}
