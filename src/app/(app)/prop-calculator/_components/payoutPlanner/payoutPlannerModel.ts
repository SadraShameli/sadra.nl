import { ZodError } from 'zod';

import { formatDisplayDate, formatWholeOrCentsCurrency } from '~/lib/format';
import {
    type Dollars,
    dollars,
    DrawdownKind,
    findFirm,
    minimumPayoutRequest,
    PayoutGate,
    type PayoutInputsRead,
    payoutInputsRead,
    type Plan,
    TradingPhase,
} from '~/lib/prop-calculator';
import {
    AccountReconstruction,
    AccountReconstructionError,
    type AccountSnapshotInput,
    accountSnapshotInputSchema,
    AdviceSource,
    assertPlausibleSnapshot,
    type BlockedPayoutReadiness,
    type CumulativePayoutTriggerAssumption,
    DashboardBalanceConvention,
    type DocumentedPolicySpec,
    type EligiblePayoutReadiness,
    type FirmMinimumAboveRequestNotice,
    firmMinimumNotice,
    fundedCycleSeedFromTracker,
    fundedLiveTriggerFieldsOf,
    ImplausibleSnapshotError,
    LIVE_TRIGGER_NOT_CHECKED,
    liveTriggerCountText,
    LiveTriggerCoverage,
    liveTriggerLimitsFor,
    type NextPayoutProjection,
    NO_PENDING_PAYOUT_COUNTS,
    PAYOUT_AFTER_SNAPSHOT_TEXT,
    type PayoutBlockReason,
    PayoutBlockReasonKind,
    payoutPath,
    type PayoutPathStep,
    PayoutPathStepUnit,
    type PayoutReadiness,
    payoutReadiness,
    PayoutReadinessKind,
    type PayoutWait,
    PayoutWaitBasis,
    pendingPayoutCountsOf,
    pricedCumulativeTriggerAssumptionOf,
    type ReconstructedFundedOrEvalAccount,
    type RetainedCushionBasis,
    retainedCushionForStage,
    type RulebookParameters,
    ruleCappedWithdrawable,
    runNextPayoutProjection,
    SizingStage,
    type SnapshotPlausibilityIssue,
    toSimInputs,
    verifiedCumulativeTriggerOf,
} from '~/lib/prop-calculator/advisor';
import {
    payoutStakeComparison,
    type PayoutStakeComparisonOutcome,
} from '~/lib/prop-calculator/advisor/value';

import { type PayoutPlannerStoredAccount } from './payoutPlannerStoredAccount';

export const PLANNER_LIVE_TRIGGERS_NOT_CHECKED_TEXT =
    "Live triggers are not checked here: this planner does not know how many payouts your accounts at the firm have been paid, so a payout that moves an account live is not flagged. Compare the firm's live-transition rule with your own payout history before you request.";

export const PAST_PAYOUTS_NOT_COUNTED_TEXT =
    'Payouts you already took are not counted: the outlook simulations start from $0 paid toward this trigger, so an account that has paid out before reaches it sooner than shown. Compare the trigger with your own payout history.';

const TERMINAL_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.AccountConcluded,
    PayoutGate.LadderExhausted,
    PayoutGate.LifetimeDollarCapReached,
]);

export enum PayoutPlannerMissingInput {
    BalanceAtLastPayout = 'balance-at-last-payout',
    CycleBestDayProfit = 'cycle-best-day-profit',
    FirstFundedTradeOn = 'first-funded-trade-on',
    LastPayoutOn = 'last-payout-on',
}

export enum PayoutPlannerResultKind {
    Blocked = 'blocked',
    Implausible = 'implausible',
    NeedsInput = 'needs-input',
    Ready = 'ready',
    Unreadable = 'unreadable',
}

export interface PayoutPlannerAccountInput {
    readonly asOf: string;
    readonly balance: Dollars;
    readonly balanceAtLastPayout: Dollars | null;
    readonly cycleBestDayProfit: Dollars | null;
    readonly firstFundedTradeOn: null | string;
    readonly floorAtLastPayout: Dollars | null;
    readonly lastPayoutOn: null | string;
    readonly payoutsTaken: number;
    readonly peak: Dollars | null;
    readonly plan: Plan;
    readonly qualifyingDaysSinceLastPayout: number;
    readonly requestSize: Dollars;
    readonly rulebook: RulebookParameters;
    readonly stored: null | PayoutPlannerStoredAccount;
}

export interface PayoutPlannerBlockedResult {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly blockingGateText: string;
    readonly firmMinimumNotice: FirmMinimumAboveRequestNotice | null;
    readonly kind: PayoutPlannerResultKind.Blocked;
    readonly liveTriggerNote: null | string;
    readonly path: readonly PayoutPathStep[];
    readonly readiness: BlockedPayoutReadiness;
    readonly simStayCeiling: null | SimStayCeiling;
    readonly waitText: string;
}

export interface PayoutPlannerFundedAccount {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly retainedCushion: PayoutPlannerRetainedCushion;
}

export interface PayoutPlannerImplausibleResult {
    readonly issues: readonly SnapshotPlausibilityIssue[];
    readonly kind: PayoutPlannerResultKind.Implausible;
}

export interface PayoutPlannerNeedsInputResult {
    readonly kind: PayoutPlannerResultKind.NeedsInput;
    readonly missing: readonly PayoutPlannerMissingInput[];
}

export interface PayoutPlannerOutlook {
    readonly cumulativePayoutTrigger?: CumulativePayoutTriggerAssumption;
    readonly pastPayoutsNote?: string;
    readonly projection: NextPayoutProjection;
    readonly stakeComparison: null | PayoutStakeComparisonOutcome;
}

export interface PayoutPlannerOutlookRequest {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly isEligible: boolean;
    readonly spec: DocumentedPolicySpec;
}

export interface PayoutPlannerReadyResult {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly firmMinimumNotice: FirmMinimumAboveRequestNotice | null;
    readonly kind: PayoutPlannerResultKind.Ready;
    readonly liveTriggerNote: null | string;
    readonly netAfterSplit: Dollars;
    readonly path: readonly PayoutPathStep[];
    readonly readiness: EligiblePayoutReadiness;
    readonly retainedCushion: PayoutPlannerRetainedCushion;
    readonly ruleCappedWithdrawable: Dollars;
    readonly simStayCeiling: null | SimStayCeiling;
}

export type PayoutPlannerResult =
    | PayoutPlannerBlockedResult
    | PayoutPlannerImplausibleResult
    | PayoutPlannerNeedsInputResult
    | PayoutPlannerReadyResult
    | PayoutPlannerUnreadableResult;

export interface PayoutPlannerRetainedCushion {
    readonly amount: Dollars;
    readonly basis: RetainedCushionBasis;
}

export interface PayoutPlannerUnreadableResult {
    readonly kind: PayoutPlannerResultKind.Unreadable;
    readonly reason: string;
}

export interface SimStayCeiling {
    readonly cumulativePayoutLimit: Dollars;
    readonly fetchedOn: string;
    readonly sourceUrl: string;
}

export function payoutBlockReasonText(reason: PayoutBlockReason): string {
    switch (reason.kind) {
        case PayoutBlockReasonKind.Gate: {
            return payoutGateText(reason.gate);
        }
        case PayoutBlockReasonKind.PayoutPending: {
            return PAYOUT_AFTER_SNAPSHOT_TEXT;
        }
        case PayoutBlockReasonKind.WouldTriggerLive: {
            return `this payout would trigger a live-account transition (${liveTriggerCountText(reason.trigger)})`;
        }
    }
}

export function payoutFirmMinimumMessage(
    notice: FirmMinimumAboveRequestNotice,
): string {
    return `firm minimum ${money(notice.minimumRequestAmount)} is above your ${money(notice.requestedAmount)} request`;
}

export function payoutGateClearedText(gate: PayoutGate): string {
    switch (gate) {
        case PayoutGate.AccountConcluded: {
            return 'the account is still open (the lifetime payout limit is not reached)';
        }
        case PayoutGate.BelowFullRequest: {
            return 'the ladder step affords the full requested amount';
        }
        case PayoutGate.BelowMinPayoutProfit: {
            return 'the account has reached the minimum payout profit';
        }
        case PayoutGate.BelowMinRequest: {
            return 'the withdrawable amount meets the plan minimum request';
        }
        case PayoutGate.DayGateNotMet: {
            return 'the day gate since the last pass or payout is met';
        }
        case PayoutGate.EarlyWithdrawalBelowFloor: {
            return 'no one-time early withdrawal puts the balance at or below the floor';
        }
        case PayoutGate.EarlyWithdrawalBelowMinimum: {
            return 'no one-time early withdrawal falls below its own minimum';
        }
        case PayoutGate.FundedConsistency: {
            return 'the funded consistency rule is met';
        }
        case PayoutGate.LadderExhausted: {
            return 'a payout-ladder step is still available';
        }
        case PayoutGate.LadderStepUnaffordable: {
            return 'the current ladder step can afford this request';
        }
        case PayoutGate.LifetimeDollarCapReached: {
            return 'the lifetime payout dollar cap is not reached';
        }
        case PayoutGate.NothingWithdrawable: {
            return 'there is an amount withdrawable above the retained cushion';
        }
    }
}

export function payoutGateText(gate: PayoutGate): string {
    switch (gate) {
        case PayoutGate.AccountConcluded: {
            return 'the account has already concluded (the lifetime payout limit is reached)';
        }
        case PayoutGate.BelowFullRequest: {
            return 'the ladder step affords less than the full requested amount';
        }
        case PayoutGate.BelowMinPayoutProfit: {
            return 'the account has not reached the minimum payout profit yet';
        }
        case PayoutGate.BelowMinRequest: {
            return 'the withdrawable amount is below the plan minimum request';
        }
        case PayoutGate.DayGateNotMet: {
            return 'the day gate since the last pass or payout has not been met yet';
        }
        case PayoutGate.EarlyWithdrawalBelowFloor: {
            return 'a one-time early withdrawal would put the balance at or below the floor';
        }
        case PayoutGate.EarlyWithdrawalBelowMinimum: {
            return 'a one-time early withdrawal would be below its own minimum';
        }
        case PayoutGate.FundedConsistency: {
            return 'the funded consistency rule is currently violated';
        }
        case PayoutGate.LadderExhausted: {
            return 'every payout-ladder step has already been used';
        }
        case PayoutGate.LadderStepUnaffordable: {
            return 'the current ladder step cannot afford this request';
        }
        case PayoutGate.LifetimeDollarCapReached: {
            return 'the lifetime payout dollar cap has been reached';
        }
        case PayoutGate.NothingWithdrawable: {
            return 'nothing is withdrawable above the retained cushion';
        }
    }
}

export function payoutMissingInputText(
    missing: PayoutPlannerMissingInput,
): string {
    switch (missing) {
        case PayoutPlannerMissingInput.BalanceAtLastPayout: {
            return 'Enter the balance at the last payout. This plan counts the profit since that payout, so without it there is no verdict and no size.';
        }
        case PayoutPlannerMissingInput.CycleBestDayProfit: {
            return 'Enter the best day of this payout cycle. This plan limits how much of the profit one day may be, so without it there is no verdict and no size.';
        }
        case PayoutPlannerMissingInput.FirstFundedTradeOn: {
            return 'Enter the date of the first funded trade. This plan counts the days to a payout from it, so without it there is no verdict and no size.';
        }
        case PayoutPlannerMissingInput.LastPayoutOn: {
            return 'Enter the date of the last payout. This plan counts the days to the next payout from it, so without it there is no verdict and no size.';
        }
    }
}

export function payoutPathStepText(step: PayoutPathStep): string {
    if (step.satisfied) return `cleared: ${payoutGateClearedText(step.gate)}`;
    const label = payoutGateText(step.gate);
    if (step.remaining === null) return label;
    switch (step.unit) {
        case PayoutPathStepUnit.Count: {
            return `${label}: ${countText(step.remaining, 'more')}`;
        }
        case PayoutPathStepUnit.Days: {
            return `${label}: ${countText(step.remaining, 'day')} left`;
        }
        case PayoutPathStepUnit.Dollars: {
            return `${label}: ${money(step.remaining)} left`;
        }
        case PayoutPathStepUnit.None: {
            return label;
        }
    }
}

export function payoutWaitText(
    wait: null | PayoutWait,
    reason: PayoutBlockReason,
): string {
    const resolved = wait ?? unmeasuredWaitFor(reason);
    if (resolved === null) {
        return 'wait: no further profit or time reaches this payout';
    }
    switch (resolved.basis) {
        case PayoutWaitBasis.CalendarDays: {
            return `wait: ${countText(resolved.daysStillNeeded, 'calendar day')}`;
        }
        case PayoutWaitBasis.NoClosedForm: {
            return 'wait: more profit or time (no closed-form estimate)';
        }
        case PayoutWaitBasis.Profit: {
            return `wait: ${money(resolved.profitStillNeeded)} more profit`;
        }
        case PayoutWaitBasis.QualifyingDays: {
            return `wait: ${countText(resolved.daysStillNeeded, 'qualifying day')}`;
        }
    }
}

export function planPayoutOutlook(
    request: PayoutPlannerOutlookRequest,
): PayoutPlannerOutlook {
    const { account, isEligible, spec } = request;
    if (account.fundedTracker === null) {
        throw new Error(
            'planPayoutOutlook: expected a funded account with a payout tracker',
        );
    }
    const base = toSimInputs(account.plan, spec);
    const projection = runNextPayoutProjection(account.plan, {
        base,
        policy: spec.enginePolicy,
        source: AdviceSource.NextPayoutProjection,
        start: {
            phase: TradingPhase.Funded,
            seed: fundedCycleSeedFromTracker(
                account.plan,
                account.state,
                account.fundedTracker,
            ),
            state: account.state,
        },
    });
    const cumulativePayoutTrigger = pricedCumulativeTriggerAssumptionOf(base);
    return {
        ...(cumulativePayoutTrigger !== undefined && {
            cumulativePayoutTrigger,
            pastPayoutsNote: PAST_PAYOUTS_NOT_COUNTED_TEXT,
        }),
        projection,
        stakeComparison: isEligible
            ? payoutStakeComparison(account, spec)
            : null,
    };
}

export function planPayoutReadiness(
    input: PayoutPlannerAccountInput,
): PayoutPlannerResult {
    let reconstructed: PayoutPlannerFundedAccount;
    try {
        reconstructed = reconstructPayoutPlannerAccount(input);
    } catch (error) {
        if (error instanceof ImplausibleSnapshotError) {
            return {
                issues: error.issues,
                kind: PayoutPlannerResultKind.Implausible,
            };
        }
        if (error instanceof ZodError) {
            return {
                kind: PayoutPlannerResultKind.Unreadable,
                reason: schemaErrorText(error),
            };
        }
        if (error instanceof AccountReconstructionError) {
            return {
                kind: PayoutPlannerResultKind.Unreadable,
                reason: error.message,
            };
        }
        throw error;
    }
    const { account, retainedCushion } = reconstructed;
    const fundedTracker = account.fundedTracker;
    if (fundedTracker === null) {
        throw new Error(
            'planPayoutReadiness: expected a funded account with a payout tracker',
        );
    }
    const { state } = account;

    const liveTrigger = liveTriggerLimitsFor(
        findFirm(input.plan.id.firm)?.accountPolicy,
        input.plan,
        input.stored?.paidPayoutsSinceLastLiveAccount ?? null,
    );
    const liveTriggerNote =
        liveTrigger.coverage === LiveTriggerCoverage.NotChecked
            ? PLANNER_LIVE_TRIGGERS_NOT_CHECKED_TEXT
            : null;
    const readiness = payoutReadiness(input.plan, state, fundedTracker, {
        ...pendingPayoutCountsOf(account),
        liveTrigger,
        minRetainedCushion: retainedCushion.amount,
        payoutRequestSize: input.requestSize,
        pendingPayouts: 0,
    });

    const missing = missingInputsOf(
        input,
        readiness,
        state.balance - fundedTracker.lastPayoutBalance,
    );
    if (missing.length > 0) {
        return { kind: PayoutPlannerResultKind.NeedsInput, missing };
    }

    const notice = firmMinimumNotice(
        input.requestSize,
        minimumPayoutRequest(input.plan),
    );

    const path = payoutPath(
        state,
        input.plan,
        fundedTracker,
        retainedCushion.amount,
        input.requestSize,
    );

    switch (readiness.kind) {
        case PayoutReadinessKind.Blocked: {
            return {
                account,
                blockingGateText: payoutBlockReasonText(readiness.reason),
                firmMinimumNotice: notice,
                kind: PayoutPlannerResultKind.Blocked,
                liveTriggerNote,
                path,
                readiness,
                simStayCeiling: simStayCeilingOf(input.plan),
                waitText: payoutWaitText(readiness.wait, readiness.reason),
            };
        }
        case PayoutReadinessKind.Eligible: {
            return {
                account,
                firmMinimumNotice: notice,
                kind: PayoutPlannerResultKind.Ready,
                liveTriggerNote,
                netAfterSplit: dollars(readiness.traderReceives),
                path,
                readiness,
                retainedCushion,
                ruleCappedWithdrawable: ruleCappedWithdrawable(
                    input.plan,
                    fundedTracker,
                    state,
                    retainedCushion.amount,
                ),
                simStayCeiling: simStayCeilingOf(input.plan),
            };
        }
    }
}

export function reconstructPayoutPlannerAccount(
    input: PayoutPlannerAccountInput,
): PayoutPlannerFundedAccount {
    const snapshot = accountSnapshotInputSchema.parse(
        payoutPlannerSnapshotOf(input),
    );
    assertPlausibleSnapshot(input.plan, snapshot);

    const account = AccountReconstruction.rebuild(
        snapshot,
        input.plan,
        input.stored?.policy.personalCaps.maxRiskPerTrade ?? null,
        input.stored?.pendingPayoutCounts ?? NO_PENDING_PAYOUT_COUNTS,
        input.rulebook.live.cushionPercent,
    );
    if (
        account.kind !== TradingPhase.Funded ||
        account.fundedTracker === null
    ) {
        throw new Error(
            'reconstructPayoutPlannerAccount: expected a funded account with a payout tracker',
        );
    }

    const retainedCushion = retainedCushionForStage(input.rulebook, {
        ...fundedLiveTriggerFieldsOf(LIVE_TRIGGER_NOT_CHECKED),
        ...NO_PENDING_PAYOUT_COUNTS,
        pendingPayouts: dollars(0),
        personalRequestOverride: null,
        personalRetainedCushion:
            input.stored?.policy.retainedCushionRequest ?? null,
        plan: input.plan,
        stage: SizingStage.Funded,
        state: account.state,
        tracker: account.fundedTracker,
    });

    return { account, retainedCushion };
}

export function simStayCeilingText(ceiling: SimStayCeiling): string {
    return `This planner's simulations send an account live once the payouts it receives, counted after the profit split, reach ${money(ceiling.cumulativePayoutLimit)} (${ceiling.sourceUrl}, fetched ${formatDisplayDate(ceiling.fetchedOn)}), and the payout that reaches it is still paid, so a withdrawal size it favors can cross it. The size you type here is not checked against this trigger. Keep your total paid below it to stay simulated. The firm may count gross payouts rather than what you receive after the split and fees, which would put the ceiling lower in what you receive. This tool cannot subtract your past payouts, so compare the trigger with your own payout history.`;
}

function blockingGateOf(
    readiness: PayoutReadiness,
): null | PayoutGate | undefined {
    if (readiness.kind === PayoutReadinessKind.Eligible) return null;
    return readiness.reason.kind === PayoutBlockReasonKind.Gate
        ? readiness.reason.gate
        : undefined;
}

function countText(count: number, noun: string): string {
    return `${count} ${noun}${count === 1 ? '' : 's'}`;
}

function missingInputsOf(
    input: PayoutPlannerAccountInput,
    readiness: PayoutReadiness,
    cycleProfit: number,
): readonly PayoutPlannerMissingInput[] {
    const gate = blockingGateOf(readiness);
    if (gate === undefined || (gate !== null && TERMINAL_GATES.has(gate))) {
        return [];
    }
    const read = payoutInputsRead(input.plan, input.payoutsTaken);
    const needsBalance =
        read.lastPayoutBalance && input.balanceAtLastPayout === null;
    const needsBestDay =
        read.cycleBestDayProfit &&
        input.cycleBestDayProfit === null &&
        (needsBalance ||
            (gate === PayoutGate.FundedConsistency && cycleProfit > 0));
    const isDateOpen =
        needsBalance || needsBestDay || gate === PayoutGate.DayGateNotMet;
    const needed: readonly (readonly [PayoutPlannerMissingInput, boolean])[] = [
        [PayoutPlannerMissingInput.BalanceAtLastPayout, needsBalance],
        [PayoutPlannerMissingInput.CycleBestDayProfit, needsBestDay],
        [
            PayoutPlannerMissingInput.FirstFundedTradeOn,
            isDateOpen &&
                read.firstFundedTradeOn &&
                input.firstFundedTradeOn === null,
        ],
        [
            PayoutPlannerMissingInput.LastPayoutOn,
            isDateOpen && read.lastPayoutOn && input.lastPayoutOn === null,
        ],
    ];
    return needed.flatMap(([missing, isNeeded]) => (isNeeded ? [missing] : []));
}

function money(amount: number): string {
    return formatWholeOrCentsCurrency(amount);
}

function payoutPlannerSnapshotOf(
    input: PayoutPlannerAccountInput,
): AccountSnapshotInput {
    const read: PayoutInputsRead = payoutInputsRead(
        input.plan,
        input.payoutsTaken,
    );
    const hasStoredCycle = input.stored !== null && input.payoutsTaken > 0;
    return {
        asOf: input.stored?.snapshotOn ?? input.asOf,
        balance: input.balance,
        balanceAtLastPayout:
            hasStoredCycle || read.lastPayoutBalance
                ? (input.balanceAtLastPayout ?? undefined)
                : undefined,
        cycleBestDayProfit:
            input.stored !== null || read.cycleBestDayProfit
                ? (input.cycleBestDayProfit ?? undefined)
                : undefined,
        dashboardConvention: DashboardBalanceConvention.Nominal,
        firstFundedTradeOn: read.firstFundedTradeOn
            ? (input.firstFundedTradeOn ?? undefined)
            : undefined,
        floorAtLastPayout: input.floorAtLastPayout ?? undefined,
        lastPayoutOn: input.lastPayoutOn ?? undefined,
        payoutsTaken: input.payoutsTaken,
        qualifyingDaysSinceLastPayout: input.qualifyingDaysSinceLastPayout,
        stage: SizingStage.Funded,
        ...(input.stored === null
            ? peakFieldsFor(input.plan, input.peak ?? input.balance)
            : storedFieldsOf(input.plan, input.peak, input.stored)),
    };
}

function peakFieldsFor(
    plan: Plan,
    effectivePeak: Dollars | undefined,
): Pick<AccountSnapshotInput, 'highestEodBalance' | 'highestIntradayBalance'> {
    switch (plan.fundedDrawdown.kind) {
        case DrawdownKind.EodTrailing: {
            return { highestEodBalance: effectivePeak };
        }
        case DrawdownKind.IntradayTrailing: {
            return { highestIntradayBalance: effectivePeak };
        }
        case DrawdownKind.Static: {
            return {};
        }
    }
}

function schemaErrorText(error: ZodError): string {
    return error.issues
        .map((issue) =>
            issue.path.length === 0
                ? issue.message
                : `${issue.path.join('.')}: ${issue.message}`,
        )
        .join('; ');
}

function simStayCeilingOf(plan: Plan): null | SimStayCeiling {
    const verified = verifiedCumulativeTriggerOf(
        findFirm(plan.id.firm)?.accountPolicy,
        plan,
    );
    return verified === null
        ? null
        : {
              cumulativePayoutLimit: verified.amount,
              fetchedOn: verified.source.fetchedOn,
              sourceUrl: verified.source.url,
          };
}

function storedFieldsOf(
    plan: Plan,
    peak: Dollars | null,
    stored: PayoutPlannerStoredAccount,
): Partial<AccountSnapshotInput> {
    return {
        cumulativePayout: stored.cumulativePayout ?? undefined,
        dashboardFloor: stored.dashboardFloor ?? undefined,
        fundedResetsUsed: stored.fundedResetsUsed ?? undefined,
        highestEodBalance: stored.highestEodBalance ?? undefined,
        highestIntradayBalance: stored.highestIntradayBalance ?? undefined,
        tradingDays: stored.tradingDays ?? undefined,
        ...peakFieldsFor(plan, peak ?? undefined),
    };
}

function unmeasuredWaitFor(reason: PayoutBlockReason): null | PayoutWait {
    switch (reason.kind) {
        case PayoutBlockReasonKind.Gate: {
            return TERMINAL_GATES.has(reason.gate)
                ? null
                : { basis: PayoutWaitBasis.NoClosedForm };
        }
        case PayoutBlockReasonKind.PayoutPending: {
            return { basis: PayoutWaitBasis.NoClosedForm };
        }
        case PayoutBlockReasonKind.WouldTriggerLive: {
            return null;
        }
    }
}
