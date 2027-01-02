import '~/lib/plainZodWords';

import { ZodError } from 'zod';

import type { ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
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
    LiveTriggerCoverage,
    liveTriggerLimitsFor,
    type NextPayoutProjection,
    NO_PENDING_PAYOUT_COUNTS,
    PayoutBlockReasonKind,
    payoutPath,
    type PayoutPathStep,
    type PayoutReadiness,
    payoutReadiness,
    PayoutReadinessKind,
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
import type { EngineText } from '~/lib/prop-calculator/EngineText';

import type { PayoutPlannerStoredAccount } from './payoutPlannerStoredAccount';
import {
    isTerminalPayoutGate,
    joinedPayoutPath,
    payoutBlockReasonText,
    payoutWaitText,
} from './payoutTexts';

const PEAK_FIELDS: ReadonlySet<SnapshotInputField> = new Set([
    SnapshotInputField.HighestEodBalance,
    SnapshotInputField.HighestIntradayBalance,
]);

const LOWERED_GATES: ReadonlySet<PayoutGate> = new Set([
    PayoutGate.BelowFullRequest,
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

function withLoweredRequest(
    path: readonly PayoutPathStep[],
): readonly PayoutPathStep[] {
    return path.map((step) =>
        LOWERED_GATES.has(step.gate)
            ? { ...step, remaining: null, satisfied: false }
            : step,
    );
}
