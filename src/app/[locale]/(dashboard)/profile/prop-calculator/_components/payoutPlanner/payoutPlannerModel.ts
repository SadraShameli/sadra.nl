import { ZodError } from 'zod';

import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import {
    type Dollars,
    dollars,
    DrawdownKind,
    findFirm,
    minimumPayoutRequest,
    ONE_CENT,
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
    highestPayoutNow,
    ImplausibleSnapshotError,
    LIVE_TRIGGER_NOT_CHECKED,
    liveTriggerCountText,
    LiveTriggerCoverage,
    liveTriggerLimitsFor,
    type NextPayoutProjection,
    NO_PENDING_PAYOUT_COUNTS,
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
    runNextPayoutProjection,
    SizingStage,
    SnapshotInputField,
    type SnapshotPlausibilityIssue,
    toSimInputs,
    verifiedCumulativeTriggerOf,
} from '~/lib/prop-calculator/advisor';
import {
    payoutStakeComparison,
    type PayoutStakeComparisonOutcome,
    withPayoutRequest,
} from '~/lib/prop-calculator/advisor/value';
import { type EngineText } from '~/lib/prop-calculator/EngineText';

import { type PayoutPlannerStoredAccount } from './payoutPlannerStoredAccount';

const TERMINAL_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.AccountConcluded,
    PayoutGate.LadderExhausted,
    PayoutGate.LifetimeDollarCapReached,
]);

const PEAK_FIELDS: ReadonlySet<SnapshotInputField> = new Set([
    SnapshotInputField.HighestEodBalance,
    SnapshotInputField.HighestIntradayBalance,
]);

const LOWERED_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.BelowFullRequest,
    PayoutGate.LadderStepUnaffordable,
]);

const AMOUNT_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.BelowFullRequest,
    PayoutGate.BelowMinRequest,
    PayoutGate.LadderStepUnaffordable,
    PayoutGate.NothingWithdrawable,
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
    readonly projection: NextPayoutProjection;
    readonly stakeComparison: null | PayoutStakeComparisonOutcome;
}

export interface PayoutPlannerOutlookRequest {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly isEligible: boolean;
    readonly requestSize: number;
    readonly spec: DocumentedPolicySpec;
}

export interface PayoutPlannerReadyResult {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly firmMinimumNotice: FirmMinimumAboveRequestNotice | null;
    readonly highestPossible: Dollars;
    readonly isLowered: boolean;
    readonly kind: PayoutPlannerResultKind.Ready;
    readonly liveTriggerNote: null | string;
    readonly netAfterSplit: Dollars;
    readonly path: readonly PayoutPathStep[];
    readonly readiness: EligiblePayoutReadiness;
    readonly retainedCushion: PayoutPlannerRetainedCushion;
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

export function isTerminalPayoutGate(gate: PayoutGate): boolean {
    return TERMINAL_GATES.has(gate);
}

export function joinedPayoutPath(
    path: readonly PayoutPathStep[],
): readonly PayoutPathStep[] {
    const isOpen = (gate: PayoutGate) =>
        path.some((step) => step.gate === gate && !step.satisfied);
    const leading = [
        PayoutGate.BelowMinPayoutProfit,
        PayoutGate.NothingWithdrawable,
        PayoutGate.BelowMinRequest,
    ].find(isOpen);
    if (leading === undefined) return path;
    const isJoined = (step: PayoutPathStep) =>
        !step.satisfied &&
        step.gate !== leading &&
        AMOUNT_GATES.has(step.gate) &&
        (leading !== PayoutGate.BelowMinRequest ||
            step.gate === PayoutGate.BelowFullRequest);
    const [largest] = path
        .filter(
            (step) =>
                step.unit === PayoutPathStepUnit.Dollars &&
                (step.gate === leading || isJoined(step)),
        )
        .toSorted(
            (a, b) => (b.remaining ?? Infinity) - (a.remaining ?? Infinity),
        );
    return path
        .filter((step) => !isJoined(step))
        .map((step) => {
            if (step.gate === leading) {
                return { ...(largest ?? step), gate: leading };
            }
            return step.gate === PayoutGate.EarlyWithdrawalBelowMinimum
                ? { ...step, remaining: null }
                : step;
        });
}

export function payoutBlockReasonText(
    { t }: ToolPagesText,
    engineText: EngineText,
    reason: PayoutBlockReason,
): string {
    switch (reason.kind) {
        case PayoutBlockReasonKind.Gate: {
            return t(`payoutGate.blocked.${reason.gate}`);
        }
        case PayoutBlockReasonKind.PayoutPending: {
            return engineText.t('advisor.nextPayout.payoutAfterSnapshot');
        }
        case PayoutBlockReasonKind.WouldTriggerLive: {
            return t('payoutGate.wouldTriggerLive', {
                trigger: liveTriggerCountText(engineText, reason.trigger),
            });
        }
    }
}

export function payoutFirmMinimumMessage(
    { format, t }: ToolPagesText,
    notice: FirmMinimumAboveRequestNotice,
): string {
    return t('payoutPlanner.readiness.firmMinimum', {
        minimum: format.wholeOrCentsCurrency(notice.minimumRequestAmount),
        requested: format.wholeOrCentsCurrency(notice.requestedAmount),
    });
}

export function payoutMissingInputText(
    { t }: ToolPagesText,
    missing: PayoutPlannerMissingInput,
): string {
    return t(`payoutPlanner.missingInput.${missing}`);
}

export function payoutPathStepText(
    { format, t }: ToolPagesText,
    step: PayoutPathStep,
): string {
    if (step.satisfied) {
        return t(`payoutGate.cleared.${step.gate}`);
    }
    const gate = t(`payoutGate.blocked.${step.gate}`);
    if (step.remaining === null) return gate;
    switch (step.unit) {
        case PayoutPathStepUnit.Count: {
            return t('payoutGate.step.count', {
                count: step.remaining,
                countText: format.exact(step.remaining),
                gate,
            });
        }
        case PayoutPathStepUnit.Days: {
            return t('payoutGate.step.days', {
                count: step.remaining,
                countText: format.exact(step.remaining),
                gate,
            });
        }
        case PayoutPathStepUnit.Dollars: {
            if (step.remaining < 1) return gate;
            const amount = format.currency(Math.ceil(step.remaining));
            return step.largestDayProfit === undefined
                ? t('payoutGate.step.dollars', { amount, gate })
                : t('payoutGate.step.dollarsSpread', {
                      amount,
                      gate,
                      largest: format.currency(
                          Math.floor(step.largestDayProfit),
                      ),
                  });
        }
        case PayoutPathStepUnit.None: {
            return gate;
        }
    }
}

export function payoutWaitText(
    { format, t }: ToolPagesText,
    wait: null | PayoutWait,
    reason: PayoutBlockReason,
): string {
    const resolved =
        reason.kind === PayoutBlockReasonKind.WouldTriggerLive
            ? null
            : (wait ?? unmeasuredWaitFor(reason));
    if (resolved === null) return t('payoutGate.wait.never');
    switch (resolved.basis) {
        case PayoutWaitBasis.CalendarDays: {
            return t('payoutGate.wait.calendarDays', {
                count: resolved.daysStillNeeded,
                countText: format.exact(resolved.daysStillNeeded),
            });
        }
        case PayoutWaitBasis.NoClosedForm: {
            return t('payoutGate.wait.noClosedForm');
        }
        case PayoutWaitBasis.Profit: {
            const { largestDayProfit, profitStillNeeded } = resolved;
            if (profitStillNeeded < 1) return t('payoutGate.wait.someProfit');
            const amount = format.currency(Math.ceil(profitStillNeeded));
            return largestDayProfit === undefined
                ? t('payoutGate.wait.profit', { amount })
                : t('payoutGate.wait.profitSpread', {
                      amount,
                      largest: format.currency(Math.floor(largestDayProfit)),
                  });
        }
        case PayoutWaitBasis.QualifyingDays: {
            return t('payoutGate.wait.qualifyingDays', {
                count: resolved.daysStillNeeded,
                countText: format.exact(resolved.daysStillNeeded),
            });
        }
    }
}

export function planPayoutOutlook(
    request: PayoutPlannerOutlookRequest,
): PayoutPlannerOutlook {
    const { account, isEligible, requestSize, spec } = request;
    if (account.fundedTracker === null) {
        throw new Error(
            'planPayoutOutlook: expected a funded account with a payout tracker',
        );
    }
    const base = toSimInputs(
        account.plan,
        withPayoutRequest(spec, requestSize),
    );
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
        }),
        projection,
        stakeComparison: isEligible
            ? payoutStakeComparison(account, spec, {
                  requestNowDollars: requestSize,
              })
            : null,
    };
}

export function planPayoutReadiness(
    text: ToolPagesText,
    engineText: EngineText,
    input: PayoutPlannerAccountInput,
): PayoutPlannerResult {
    let reconstructed: PayoutPlannerFundedAccount;
    try {
        reconstructed = reconstructPayoutPlannerAccount(input);
    } catch (error) {
        if (error instanceof ImplausibleSnapshotError) {
            return {
                issues: issuesOf(input, error.issues),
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
            ? text.t('payoutPlanner.readiness.liveTriggersNotChecked')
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

    const path = joinedPayoutPath(
        payoutPath(
            state,
            input.plan,
            fundedTracker,
            retainedCushion.amount,
            input.requestSize,
        ),
    );

    switch (readiness.kind) {
        case PayoutReadinessKind.Blocked: {
            return {
                account,
                blockingGateText: payoutBlockReasonText(
                    text,
                    engineText,
                    readiness.reason,
                ),
                firmMinimumNotice: notice,
                kind: PayoutPlannerResultKind.Blocked,
                liveTriggerNote,
                path,
                readiness,
                simStayCeiling: simStayCeilingOf(input.plan),
                waitText: payoutWaitText(
                    text,
                    readiness.wait,
                    readiness.reason,
                ),
            };
        }
        case PayoutReadinessKind.Eligible: {
            const isLowered =
                input.requestSize - readiness.requestedAmount > ONE_CENT / 2;
            return {
                account,
                firmMinimumNotice: notice,
                highestPossible: highestPayoutNow(
                    input.plan,
                    fundedTracker,
                    state,
                    retainedCushion.amount,
                ),
                isLowered,
                kind: PayoutPlannerResultKind.Ready,
                liveTriggerNote,
                netAfterSplit: dollars(readiness.traderReceives),
                path: isLowered ? withLoweredRequest(path) : path,
                readiness,
                retainedCushion,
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

export function simStayCeilingText(
    { format, t }: ToolPagesText,
    ceiling: SimStayCeiling,
): string {
    return t('payoutPlanner.readiness.simStayCeiling', {
        date: format.date(ceiling.fetchedOn),
        limit: format.wholeOrCentsCurrency(ceiling.cumulativePayoutLimit),
        source: ceiling.sourceUrl,
    });
}

function blockingGateOf(
    readiness: PayoutReadiness,
): null | PayoutGate | undefined {
    if (readiness.kind === PayoutReadinessKind.Eligible) return null;
    return readiness.reason.kind === PayoutBlockReasonKind.Gate
        ? readiness.reason.gate
        : undefined;
}

function issuesOf(
    input: PayoutPlannerAccountInput,
    issues: readonly SnapshotPlausibilityIssue[],
): readonly SnapshotPlausibilityIssue[] {
    if (input.peak !== null || input.stored !== null) return issues;
    const others = issues.filter(({ field }) => !PEAK_FIELDS.has(field));
    return others.length === 0 ? issues : others;
}

function missingInputsOf(
    input: PayoutPlannerAccountInput,
    readiness: PayoutReadiness,
    cycleProfit: number,
): readonly PayoutPlannerMissingInput[] {
    const gate = blockingGateOf(readiness);
    if (gate === undefined || (gate !== null && isTerminalPayoutGate(gate))) {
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
            return isTerminalPayoutGate(reason.gate)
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

function withLoweredRequest(
    path: readonly PayoutPathStep[],
): readonly PayoutPathStep[] {
    return path.map((step) =>
        LOWERED_GATES.has(step.gate)
            ? { ...step, remaining: null, satisfied: false }
            : step,
    );
}
