import { errorMessage } from '~/lib/errorMessage';
import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import {
    documentedRetainedCushionResolution,
    firmMinimumNotice,
    NO_PENDING_PAYOUT_COUNTS,
} from '~/lib/prop-calculator/advisor';
import {
    documentedFundedRisk,
    documentedFundedTakeProfit,
    documentedFundedTrades,
    type DocumentedPolicySpec,
    pricedCumulativeTriggerAssumptionOf,
    RebuyLagBasis,
    resolveDocumentedPayoutRequestSize,
    resolveDocumentedPlan,
    resolveDocumentedRetainedCushion,
    toSimInputs,
} from '~/lib/prop-calculator/advisor/policy';
import {
    type ReconstructedAccount,
    type ReconstructedFundedOrEvalAccount,
} from '~/lib/prop-calculator/advisor/ReconstructedAccount';
import {
    activationFee,
    CENTS_PER_DOLLAR,
    type FundedCycleTracker,
    minimumPayoutRequest,
    newFundedCycleTracker,
    ONE_CENT,
    PayoutDayGateBasis,
    PayoutEvaluationKind,
    type PayoutGate,
    type Plan,
    requiredDayGateDays,
    sessionDaysForCalendarDays,
    TradingPhase,
} from '~/lib/prop-calculator/core';
import {
    type LiveTransferNote,
    LiveTransferNoteKind,
    liveTransferValueAfterPayout,
} from '~/lib/prop-calculator/simulator';
import { type UncertainValue } from '~/lib/prop-calculator/stats';

import {
    accountAfterClosedSession,
    copiedFundedTracker,
    documentedPayoutEvaluation,
    documentedRetainedCushion,
    type FundedMilestone,
    MilestoneKind,
    milestoneState,
} from './MilestoneState';
import {
    type SessionReason,
    SessionReasonKind,
    type ValueAssumption,
    ValueAssumptionKind,
} from './ValueAssumption';
import { valueAtState } from './ValueAtState';
import {
    type ValueNotModeledResult,
    type ValueOutcome,
    type ValueResult,
    ValueResultKind,
    withCashAdded,
} from './ValueEstimate';

const MAX_ELIGIBILITY_PROFIT_MULTIPLE = 2;

const MAX_ELIGIBILITY_SESSIONS = 100;

const ELIGIBILITY_SESSION_SLACK = 2;

const ONE_DOLLAR = 1;

export const REQUEST_NOW_LIVE_TRIAL_CAP = 500;

export enum ValueChainStepKind {
    EvalStart = 'eval-start',
    FirstPayoutEligible = 'first-payout-eligible',
    FreshFunded = 'fresh-funded',
    PostFirstPayout = 'post-first-payout',
}

export const VALUE_CHAIN_STEP_ORDER: readonly ValueChainStepKind[] = [
    ValueChainStepKind.EvalStart,
    ValueChainStepKind.FreshFunded,
    ValueChainStepKind.FirstPayoutEligible,
    ValueChainStepKind.PostFirstPayout,
];

enum EligibilityShortfall {
    HardBreach = 'hard-breach',
    RetainedCushion = 'retained-cushion',
}

export interface FirstPayoutEligibleBuild {
    readonly account: ReconstructedFundedOrEvalAccount;
    readonly dayGateSessions: number;
    readonly fewestSessions: number;
    readonly sessions: number;
    readonly totalProfit: number;
}

export interface RequestNowValue {
    readonly continuation: ValueResult;
    readonly requestNow: ValueResult;
    readonly traderReceives: number;
}

export interface ValueChainResult {
    readonly accountValue: null | ValueOutcome;
    readonly failedSteps: readonly ValueChainStepFailure[];
    readonly steps: readonly ValueChainStep[];
}

export interface ValueChainStep {
    readonly assumptions: readonly ValueAssumption[];
    readonly kind: ValueChainStepKind;
    readonly value: ValueResult;
}

export interface ValueChainStepFailure {
    readonly kind: ValueChainStepKind;
    readonly reason: string;
}

interface ChainStepBuilt {
    readonly assumptions: readonly ValueAssumption[];
    readonly value: ValueResult;
}

type PayoutBlocker = EligibilityShortfall | PayoutGate;

class ChainStepFailure {
    constructor(readonly reason: string) {}
}

export function evalStartAccount(plan: Plan): ReconstructedFundedOrEvalAccount {
    const state = plan.initialState();
    return {
        assumptions: [],
        contractLimit: null,
        cushion: state.balance - state.threshold,
        fundedTracker: null,
        kind: TradingPhase.Eval,
        ...NO_PENDING_PAYOUT_COUNTS,
        plan,
        resolvedDailyLossLimit: null,
        state,
    };
}

export function firstPayoutEligibleAccount(
    plan: Plan,
    freshFunded: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): ReconstructedFundedOrEvalAccount {
    return firstPayoutEligibleBuild(plan, freshFunded, spec).account;
}

export function firstPayoutEligibleAssumptions(
    build: FirstPayoutEligibleBuild,
    spec: DocumentedPolicySpec,
): readonly ValueAssumption[] {
    const { account, sessions, totalProfit } = build;
    const milestone = fundedMilestoneOf(account, spec);
    return [
        {
            kind: ValueAssumptionKind.EqualSessions,
            reasons: sessionReasonsOf(build),
            sessions,
        },
        {
            kind: ValueAssumptionKind.TotalProfit,
            perSession: totalProfit / sessions,
            total: totalProfit,
        },
        { kind: ValueAssumptionKind.OneTradePerSession },
        sizingComparisonOf(build, spec),
        {
            debited: milestone.debited,
            kind: ValueAssumptionKind.Settlement,
            traderReceives: milestone.traderReceives,
        },
        ...valueBasisAssumptions(account.plan, spec),
    ];
}

export function firstPayoutEligibleBuild(
    plan: Plan,
    freshFunded: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): FirstPayoutEligibleBuild {
    const { dayGateSessions, sessions: fewestSessions } =
        fewestSessionsForPayoutGates(plan);
    const mostSessions = Math.min(
        fewestSessions + ELIGIBILITY_SESSION_SLACK,
        MAX_ELIGIBILITY_SESSIONS,
    );
    const ceiling = plan.accountSize * MAX_ELIGIBILITY_PROFIT_MULTIPLE;
    for (
        let sessions = fewestSessions;
        sessions <= mostSessions;
        sessions += 1
    ) {
        const accountFor = (profit: number) =>
            accountAfterEqualDays(freshFunded, sessions, profit);
        const built = (profit: number): FirstPayoutEligibleBuild => ({
            account: accountFor(profit),
            dayGateSessions,
            fewestSessions,
            sessions,
            totalProfit: profit,
        });
        const isEligible = (profit: number) =>
            payoutBlockerOf(accountFor(profit), spec) === null;
        let low = Math.max(
            plan.minPayoutProfit,
            sessions * (plan.minQualifyingDayProfit ?? 0),
        );
        if (isEligible(low)) return built(low);
        let high = Math.max(low * 2, ONE_DOLLAR);
        while (!isEligible(high) && high < ceiling) {
            low = high;
            high = Math.min(high * 2, ceiling);
        }
        if (!isEligible(high)) continue;
        while (high - low > ONE_CENT) {
            const middle = (low + high) / 2;
            if (isEligible(middle)) high = middle;
            else low = middle;
        }
        return built(high);
    }
    const profitableAccount = accountAfterEqualDays(
        freshFunded,
        fewestSessions,
        ceiling,
    );
    throw new Error(
        errorText('propEngine.valueChain.noEligibleAccount', {
            accountSize: String(plan.accountSize),
            blocker: payoutBlockerOf(profitableAccount, spec) ?? 'unknown',
            ceiling: String(ceiling),
            sessions: String(fewestSessions),
        }),
    );
}

export function freshFundedAccount(
    plan: Plan,
): ReconstructedFundedOrEvalAccount {
    const state = plan.initialState();
    plan.beginFundedPhase(state);
    return {
        assumptions: [],
        contractLimit: null,
        cushion: state.balance - state.threshold,
        fundedTracker: newFundedCycleTracker(state),
        kind: TradingPhase.Funded,
        ...NO_PENDING_PAYOUT_COUNTS,
        plan,
        resolvedDailyLossLimit: null,
        state,
    };
}

export function fundedTrackerAfterMilestonePayout(
    milestone: FundedMilestone,
): FundedCycleTracker {
    return copiedFundedTracker(
        milestone.plan,
        milestone.state,
        milestone.tracker,
    );
}

export function postFirstPayoutAccount(
    firstPayoutEligible: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): ReconstructedFundedOrEvalAccount {
    const milestone = milestoneState(firstPayoutEligible, spec);
    if (milestone.kind !== MilestoneKind.Funded) {
        throw new Error(
            'postFirstPayoutAccount: expected a funded milestone at the first-payout-eligible state',
        );
    }
    return {
        ...firstPayoutEligible,
        fundedTracker: fundedTrackerAfterMilestonePayout(milestone),
        state: milestone.state,
    };
}

export function requestNowValue(
    account: ReconstructedFundedOrEvalAccount,
    milestone: FundedMilestone,
    spec: DocumentedPolicySpec,
): RequestNowValue {
    const continuation = requireValue(
        valueAtState(
            {
                ...account,
                cushion: milestone.state.balance - milestone.state.threshold,
                fundedTracker: fundedTrackerAfterMilestonePayout(milestone),
                state: milestone.state,
            },
            spec,
        ),
    );
    const { traderReceives } = milestone;
    const { liveTransfer } = continuation;
    const base = toSimInputs(account.plan, spec);
    const cumulativePayoutTrigger = pricedCumulativeTriggerAssumptionOf(base);
    const disclosed = (value: ValueResult): ValueResult => ({
        ...value,
        ...(cumulativePayoutTrigger !== undefined && {
            cumulativePayoutTrigger,
        }),
    });
    if (liveTransfer === undefined) {
        return {
            continuation,
            requestNow: disclosed(withCashAdded(continuation, traderReceives)),
            traderReceives,
        };
    }
    const liveTrials = Math.min(base.trials, REQUEST_NOW_LIVE_TRIAL_CAP);
    const live = liveTransferValueAfterPayout(
        base,
        milestone.state,
        liveTrials,
    );
    const { hazard } = liveTransfer;
    return {
        continuation,
        requestNow: disclosed({
            ...continuation,
            creditFree: mixedWithLiveValue(
                continuation.creditFree,
                live,
                hazard,
                traderReceives,
            ),
            creditInclusive: mixedWithLiveValue(
                continuation.creditInclusive,
                live,
                hazard,
                traderReceives,
            ),
            liveTransfer: {
                ...liveTransfer,
                notes: [
                    ...liveTransfer.notes,
                    ...requestNowLiveTrialsNotes(liveTrials, base.trials),
                ],
                sentLiveShare: sentLiveShareWithOwnDraw(
                    liveTransfer.sentLiveShare,
                    hazard,
                ),
            },
            sharedError: undefined,
        }),
        traderReceives,
    };
}

export function requireValue<
    TModeled extends {
        readonly kind: Exclude<ValueResultKind, ValueResultKind.NotModeled>;
    },
>(outcome: TModeled | ValueNotModeledResult): TModeled {
    if (outcome.kind === ValueResultKind.NotModeled) {
        throw new Error(
            'value/ValueChain: expected a modeled outcome for an eval or funded account, got not-modeled',
        );
    }
    return outcome;
}

export function valueAfterPass(
    plan: Plan,
    spec: DocumentedPolicySpec,
): ValueResult {
    const funded = freshFundedAccount(plan);
    return withCashAdded(
        requireValue(valueAtState(funded, spec)),
        0 - activationFee(plan.fees),
    );
}

export function valueChain(
    plan: Plan,
    spec: DocumentedPolicySpec,
    account?: ReconstructedAccount,
): ValueChainResult {
    const failedSteps: ValueChainStepFailure[] = [];
    const steps: ValueChainStep[] = [];
    const record = (
        kind: ValueChainStepKind,
        outcome: ChainStepBuilt | ChainStepFailure,
    ): void => {
        if (outcome instanceof ChainStepFailure) {
            failedSteps.push({ kind, reason: outcome.reason });
        } else {
            steps.push({
                assumptions: outcome.assumptions,
                kind,
                value: outcome.value,
            });
        }
    };
    const valueOnly = (
        accountOf: () => ReconstructedFundedOrEvalAccount,
    ): ChainStepBuilt | ChainStepFailure =>
        guarded(() => ({
            assumptions: valueBasisAssumptions(plan, spec),
            value: requireValue(valueAtState(accountOf(), spec)),
        }));
    const freshFunded = freshFundedAccount(plan);
    record(
        ValueChainStepKind.EvalStart,
        valueOnly(() => evalStartAccount(plan)),
    );
    record(
        ValueChainStepKind.FreshFunded,
        valueOnly(() => freshFunded),
    );
    const eligibleBuild = guarded(() =>
        firstPayoutEligibleBuild(plan, freshFunded, spec),
    );
    record(
        ValueChainStepKind.FirstPayoutEligible,
        eligibleBuild instanceof ChainStepFailure
            ? eligibleBuild
            : guarded(() => ({
                  assumptions: firstPayoutEligibleAssumptions(
                      eligibleBuild,
                      spec,
                  ),
                  value: requireValue(
                      valueAtState(eligibleBuild.account, spec),
                  ),
              })),
    );
    record(
        ValueChainStepKind.PostFirstPayout,
        eligibleBuild instanceof ChainStepFailure
            ? eligibleStepFailed(eligibleBuild)
            : guarded(() => ({
                  assumptions: [
                      postFirstPayoutAssumption(eligibleBuild.account, spec),
                      ...valueBasisAssumptions(plan, spec),
                  ],
                  value: requireValue(
                      valueAtState(
                          postFirstPayoutAccount(eligibleBuild.account, spec),
                          spec,
                      ),
                  ),
              })),
    );
    return {
        accountValue:
            account === undefined ? null : valueAtState(account, spec),
        failedSteps,
        steps,
    };
}

export function valueChainStepAccount(
    kind: ValueChainStepKind,
    plan: Plan,
    spec: DocumentedPolicySpec,
): ReconstructedFundedOrEvalAccount {
    switch (kind) {
        case ValueChainStepKind.EvalStart: {
            return evalStartAccount(plan);
        }
        case ValueChainStepKind.FirstPayoutEligible: {
            return firstPayoutEligibleAccount(
                plan,
                freshFundedAccount(plan),
                spec,
            );
        }
        case ValueChainStepKind.FreshFunded: {
            return freshFundedAccount(plan);
        }
        case ValueChainStepKind.PostFirstPayout: {
            return postFirstPayoutAccount(
                firstPayoutEligibleAccount(
                    plan,
                    freshFundedAccount(plan),
                    spec,
                ),
                spec,
            );
        }
    }
}

function accountAfterEqualDays(
    freshFunded: ReconstructedFundedOrEvalAccount,
    sessions: number,
    profit: number,
): ReconstructedFundedOrEvalAccount {
    const dailyProfit = profit / sessions;
    let account = freshFunded;
    for (let session = 0; session < sessions; session += 1) {
        account = accountAfterClosedSession(account, dailyProfit);
    }
    return account;
}

function eligibleStepFailed({ reason }: ChainStepFailure): ChainStepFailure {
    const failure = errorText('propEngine.valueChain.eligibleStepFailed', {
        reason: errorTextList([reason]),
    });
    return new ChainStepFailure(failure);
}

function fewestSessionsForPayoutGates(plan: Plan): {
    readonly dayGateSessions: number;
    readonly sessions: number;
} {
    const requiredDays = requiredDayGateDays(plan, { payoutsIssued: 0 });
    let sessions: number;
    switch (plan.payoutDayGateBasis) {
        case PayoutDayGateBasis.CalendarDaysSinceFirstTradeOfCycle:
        case PayoutDayGateBasis.CalendarDaysSinceFirstTradeOrPayout: {
            sessions = sessionDaysForCalendarDays(requiredDays) + 1;
            break;
        }
        case PayoutDayGateBasis.QualifyingDaysSincePassOrPayout: {
            sessions = requiredDays;
            break;
        }
    }
    sessions = Math.max(sessions, 1);
    const dayGateSessions = sessions;
    const consistency = plan.fundedConsistencyRule(0);
    while (
        consistency?.isViolated(ONE_DOLLAR, sessions * ONE_DOLLAR) === true &&
        sessions < MAX_ELIGIBILITY_SESSIONS
    ) {
        sessions += 1;
    }
    return { dayGateSessions, sessions };
}

function fundedMilestoneOf(
    account: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): FundedMilestone {
    const milestone = milestoneState(account, spec);
    if (milestone.kind !== MilestoneKind.Funded) {
        throw new Error(
            'value/ValueChain: expected a funded milestone for a funded account',
        );
    }
    return milestone;
}

function guarded<T>(compute: () => T): ChainStepFailure | T {
    try {
        return compute();
    } catch (error) {
        return new ChainStepFailure(errorMessage(error));
    }
}

function mixedWithLiveValue(
    afterPayout: UncertainValue,
    live: UncertainValue,
    hazard: number,
    cash: number,
): UncertainValue {
    return {
        standardError:
            afterPayout.standardError === null || live.standardError === null
                ? null
                : Math.hypot(
                      (1 - hazard) * afterPayout.standardError,
                      hazard * live.standardError,
                  ),
        value: cash + (1 - hazard) * afterPayout.value + hazard * live.value,
    };
}

function payoutBlockerOf(
    account: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): null | PayoutBlocker {
    const evaluation = documentedPayoutEvaluation(account, spec);
    switch (evaluation.kind) {
        case PayoutEvaluationKind.Blocked: {
            return evaluation.gate;
        }
        case PayoutEvaluationKind.Eligible: {
            if (evaluation.causesHardBreach) {
                return EligibilityShortfall.HardBreach;
            }
            return retainedCushionShortfallOf(account, spec) > 0
                ? EligibilityShortfall.RetainedCushion
                : null;
        }
    }
}

function payoutRequestAssumption(
    plan: Plan,
    spec: DocumentedPolicySpec,
): ValueAssumption {
    const { enginePolicy, rulebook } = spec;
    const documentedPlan = resolveDocumentedPlan(plan, enginePolicy);
    const rulebookRequest = rulebook.payout.requestCents / CENTS_PER_DOLLAR;
    const requested = enginePolicy.payoutRequestOverride ?? rulebookRequest;
    const request = resolveDocumentedPayoutRequestSize(
        documentedPlan,
        enginePolicy,
        rulebook.payout,
    );
    const notice = firmMinimumNotice(
        requested,
        minimumPayoutRequest(documentedPlan),
    );
    return {
        isFromRulebook: requested === rulebookRequest,
        kind: ValueAssumptionKind.DocumentedRequest,
        raisedFrom: notice === null ? null : requested,
        request,
    };
}

function postFirstPayoutAssumption(
    firstPayoutEligible: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): ValueAssumption {
    const milestone = fundedMilestoneOf(firstPayoutEligible, spec);
    return {
        balance: milestone.state.balance,
        debited: milestone.debited,
        kind: ValueAssumptionKind.FirstPayoutTaken,
        traderReceives: milestone.traderReceives,
    };
}

function requestNowLiveTrialsNotes(
    liveTrials: number,
    trials: number,
): readonly LiveTransferNote[] {
    return liveTrials < trials
        ? [{ kind: LiveTransferNoteKind.RequestNowTrials, liveTrials, trials }]
        : [];
}

function retainedCushionAssumption(
    plan: Plan,
    spec: DocumentedPolicySpec,
): ValueAssumption {
    const { enginePolicy, rulebook } = spec;
    const requested = resolveDocumentedRetainedCushion(
        enginePolicy,
        rulebook.payout,
    );
    const { basis } = documentedRetainedCushionResolution(spec);
    const cushion = documentedRetainedCushion(
        resolveDocumentedPlan(plan, enginePolicy),
        spec,
    );
    return {
        basis,
        cushion,
        kind: ValueAssumptionKind.RetainedCushion,
        raisedFrom: cushion > requested ? requested : null,
    };
}

function retainedCushionShortfallOf(
    account: ReconstructedFundedOrEvalAccount,
    spec: DocumentedPolicySpec,
): number {
    const milestone = fundedMilestoneOf(account, spec);
    const required = Math.max(
        documentedRetainedCushion(
            resolveDocumentedPlan(account.plan, spec.enginePolicy),
            spec,
        ),
        ONE_CENT,
    );
    return required - (milestone.state.balance - milestone.state.threshold);
}

function sentLiveShareWithOwnDraw(
    shareAfterPayout: null | number,
    hazard: number,
): null | number {
    return shareAfterPayout === null
        ? null
        : hazard + (1 - hazard) * shareAfterPayout;
}

function sessionReasonsOf(
    build: FirstPayoutEligibleBuild,
): readonly SessionReason[] {
    const { dayGateSessions, fewestSessions, sessions } = build;
    return [
        { kind: SessionReasonKind.DayGate, sessions: dayGateSessions },
        ...(fewestSessions > dayGateSessions
            ? [
                  {
                      kind: SessionReasonKind.Consistency,
                      sessions: fewestSessions,
                  } as const,
              ]
            : []),
        ...(sessions > fewestSessions
            ? [
                  {
                      kind: SessionReasonKind.Extra,
                      profitMultiple: MAX_ELIGIBILITY_PROFIT_MULTIPLE,
                      sessions: sessions - fewestSessions,
                  } as const,
              ]
            : []),
    ];
}

function sizingComparisonOf(
    build: FirstPayoutEligibleBuild,
    spec: DocumentedPolicySpec,
): ValueAssumption {
    const { enginePolicy, rulebook } = spec;
    const tradesPerDay = documentedFundedTrades(rulebook, enginePolicy);
    const takeProfitCents = Math.round(
        documentedFundedTakeProfit(rulebook, enginePolicy) * CENTS_PER_DOLLAR,
    );
    const sessionCents = Math.round(
        (build.totalProfit / build.sessions) * CENTS_PER_DOLLAR,
    );
    const totalCents = Math.round(build.totalProfit * CENTS_PER_DOLLAR);
    const winsPerSession = Math.ceil(sessionCents / takeProfitCents);
    const tradingDays = Math.ceil(
        Math.ceil(totalCents / takeProfitCents) / tradesPerDay,
    );
    return {
        kind: ValueAssumptionKind.SizingComparison,
        sessionProfit: sessionCents / CENTS_PER_DOLLAR,
        takeProfit: takeProfitCents / CENTS_PER_DOLLAR,
        tradesPerDay,
        tradingDays,
        winsPerSession,
    };
}

function valueBasisAssumptions(
    plan: Plan,
    spec: DocumentedPolicySpec,
): readonly ValueAssumption[] {
    const { enginePolicy, rulebook, run } = spec;
    const { strategy } = rulebook;
    return [
        {
            fundedDays: enginePolicy.fundedHorizonDays,
            kind: ValueAssumptionKind.Horizon,
            maxEvalDays: run.maxEvalDays,
            seed: run.seed,
            trials: run.trials,
        },
        {
            kind: ValueAssumptionKind.Strategy,
            risk: documentedFundedRisk(rulebook, enginePolicy),
            rr: strategy.rr,
            takeProfit: documentedFundedTakeProfit(rulebook, enginePolicy),
            tradesPerDay: documentedFundedTrades(rulebook, enginePolicy),
            winrate: strategy.winrate,
        },
        payoutRequestAssumption(plan, spec),
        retainedCushionAssumption(plan, spec),
        {
            kind: ValueAssumptionKind.RebuyLag,
            measuredDays:
                enginePolicy.rebuyLagBasis === RebuyLagBasis.Measured
                    ? enginePolicy.rebuyLagDays
                    : null,
        },
    ];
}
