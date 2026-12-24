import {
    ActivationWindowKind,
    timedWindowOf,
} from '~/lib/prop-calculator/core/ActivationWindow';
import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core/constants';
import {
    type DayPolicy,
    type DayStopRule,
    DayStopRuleKind,
    DEFAULT_RUNG_SIZING,
    flatDayPolicy,
    policySizingOf,
} from '~/lib/prop-calculator/core/DayPolicy';
import { sessionDaysForCalendarDays } from '~/lib/prop-calculator/core/FundedPayoutCycle';
import {
    type Dollars,
    dollars,
    fraction,
} from '~/lib/prop-calculator/core/lib/units';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { resolvePositionSizing } from '~/lib/prop-calculator/core/PositionSizing';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';
import {
    assertDeclaredSizingMatchesPhase,
    assertPositiveSafeInteger,
    payoutRequestPolicyIssue,
    resolveCopyAccounts,
    SIM_DEFAULTS,
    SIM_INPUTS_REFUSAL_PREFIX,
    simInputsSizingIssue,
} from '~/lib/prop-calculator/simulator';
import { percentile } from '~/lib/prop-calculator/stats';

import {
    type BankrollPrices,
    bankrollPricesOf,
    type BankrollTrialContext,
    runBankrollTrial,
} from './BankrollTrial';
import { projectionAssumptionsOf } from './projectionAssumptions';
import {
    type BankrollPolicy,
    type BankrollTimelineInputs,
    type BankrollTimelineResult,
    DEFAULT_DAY_BUDGET,
    PurchaseCostKind,
    PurchaseLimitKind,
    type PurchaseOutlook,
    PurchaseOutlookKind,
    type WaitingLimit,
    WaitingLimitKind,
} from './types';

export function simulateBankrollTimeline(
    inputs: BankrollTimelineInputs,
): BankrollTimelineResult {
    const {
        bankroll,
        commissionPerRoundTrip = SIM_DEFAULTS.commissionPerRoundTrip,
        copyAccounts: requestedCopies,
        dayBudget = DEFAULT_DAY_BUDGET,
        discounts: couponDiscounts,
        fundedRrRatio: fundedRrRatioInput,
        idleDayProbability,
        instrument,
        liveTransferHazard,
        maxEvalDays,
        minRetainedCushion,
        payoutRequestPolicy,
        payoutRequestSize,
        plan,
        replay,
        riskPerTrade,
        rrRatio,
        rungSizing = DEFAULT_RUNG_SIZING,
        seed,
        stopPoints,
        trials,
        winrate: winrateInput,
    } = inputs;

    assertPositiveSafeInteger(trials, 'trials');
    assertPositiveSafeInteger(dayBudget, 'dayBudget');
    assertPositiveSafeInteger(maxEvalDays, 'maxEvalDays');
    const policyIssue = payoutRequestPolicyIssue(
        plan,
        payoutRequestPolicy,
        payoutRequestSize,
    );
    if (policyIssue !== null) {
        throw new Error(`${SIM_INPUTS_REFUSAL_PREFIX}${policyIssue}`);
    }
    const sizingIssue = simInputsSizingIssue({
        fundedDayPolicy: inputs.fundedDayPolicy,
        fundedRiskPerTrade: inputs.fundedRiskPerTrade,
        instrument,
        riskPerTrade,
        stopPoints,
    });
    if (sizingIssue !== null) {
        throw new Error(`simulateBankrollTimeline: ${sizingIssue}`);
    }

    const copyAccounts = resolveCopyAccounts(requestedCopies);
    const discounts =
        copyAccounts === 1
            ? couponDiscounts
            : plan.purchaseDiscounts(couponDiscounts, copyAccounts);
    const commission = dollars(commissionPerRoundTrip);
    const cushion = plan.resolveRetainedCushion(minRetainedCushion);
    const positionSizing = resolvePositionSizing(instrument, stopPoints);
    const requestSize =
        payoutRequestSize === undefined
            ? undefined
            : dollars(payoutRequestSize);
    const winrate = fraction(winrateInput);
    const fundedRrRatio = fundedRrRatioInput ?? rrRatio;
    const stopRule: DayStopRule = inputs.dayStop ?? {
        kind: DayStopRuleKind.None,
    };
    const evalDayPolicy = resolvePhaseDayPolicy(
        inputs,
        TradingPhase.Eval,
        stopRule,
    );
    const fundedDayPolicy = resolvePhaseDayPolicy(
        inputs,
        TradingPhase.Funded,
        stopRule,
    );
    const accountCapacity =
        bankroll.maxConcurrentAccounts === null
            ? plan.maxFundedAccounts
            : Math.min(bankroll.maxConcurrentAccounts, plan.maxFundedAccounts);
    if (accountCapacity < copyAccounts) {
        throw new Error(
            `simulateBankrollTimeline: ${copyAccounts} copied accounts do not fit the ${accountCapacity} accounts one person may hold on ${plan.label}`,
        );
    }
    const accountLimit =
        bankroll.maxConcurrentAccounts ?? plan.maxFundedAccounts;
    const waitingLimit = waitingLimitOf(plan);
    const purchase = purchaseOutlookOf(
        plan,
        bankroll,
        bankrollPricesOf(plan, discounts, copyAccounts),
    );
    const context: BankrollTrialContext = {
        bankroll,
        cardCapacity:
            purchase.kind === PurchaseOutlookKind.Nothing
                ? 0
                : Math.floor(accountLimit / copyAccounts),
        copyAccounts,
        dayBudget,
        evalDayPolicy,
        funded: {
            commission,
            discounts,
            fundedDayPolicy,
            fundedRrRatio,
            idleDayProbability,
            minRetainedCushion: cushion,
            payoutRequestPolicy,
            payoutRequestSize: requestSize,
            plan,
            positionSizing,
            rrRatio,
            rungSizing,
            winrate,
        },
        fundedCapacity: Math.floor(plan.maxFundedAccounts / copyAccounts),
        liveTransferHazard,
        maxEvalDays,
        replay,
        replayTally: inputs.replayTally,
        seed,
        waitingSessionLimit:
            waitingLimit === null || waitingLimit.kind === WaitingLimitKind.Kept
                ? null
                : waitingLimit.sessions,
    };

    const perTrial = Array.from({ length: trials }, (_, trial) =>
        runBankrollTrial(context, trial),
    );
    const perTrialCash = perTrial.map((trial) => trial.cash);
    const perTrialSpend = perTrial.map((trial) => trial.spend);
    const perTrialPayout = perTrial.map((trial) => trial.payout);
    const perTrialWithdrawn = perTrial.map((trial) => trial.withdrawn);
    const cycleDaysSamples = perTrial
        .map((trial) => trial.cycleDays)
        .filter((cycleDays) => cycleDays !== null);
    const finalNets = perTrial.map(
        ({ payout, spend }) => (payout.at(-1) ?? 0) - (spend.at(-1) ?? 0),
    );
    const finalNetNegativeCount = finalNets.filter((net) => net < 0).length;
    const ruinCount = perTrial.filter((trial) => trial.isRuined).length;

    const days: number[] = [];
    const cashP10: number[] = [];
    const cashP50: number[] = [];
    const cashP90: number[] = [];
    const cumulativeSpendP10: number[] = [];
    const cumulativeSpendP50: number[] = [];
    const cumulativeSpendP90: number[] = [];
    const payoutP10: number[] = [];
    const payoutP50: number[] = [];
    const payoutP90: number[] = [];
    const withdrawnP10: number[] = [];
    const withdrawnP50: number[] = [];
    const withdrawnP90: number[] = [];

    for (let d = 0; d <= dayBudget; d++) {
        days.push(d);
        const cashVals = perTrialCash.map((s) => s[d] ?? 0);
        const spendVals = perTrialSpend.map((s) => s[d] ?? 0);
        const payoutVals = perTrialPayout.map((s) => s[d] ?? 0);
        const withdrawnVals = perTrialWithdrawn.map((s) => s[d] ?? 0);
        cashP10.push(percentile(cashVals, 10));
        cashP50.push(percentile(cashVals, 50));
        cashP90.push(percentile(cashVals, 90));
        cumulativeSpendP10.push(percentile(spendVals, 10));
        cumulativeSpendP50.push(percentile(spendVals, 50));
        cumulativeSpendP90.push(percentile(spendVals, 90));
        payoutP10.push(percentile(payoutVals, 10));
        payoutP50.push(percentile(payoutVals, 50));
        payoutP90.push(percentile(payoutVals, 90));
        withdrawnP10.push(percentile(withdrawnVals, 10));
        withdrawnP50.push(percentile(withdrawnVals, 50));
        withdrawnP90.push(percentile(withdrawnVals, 90));
    }

    return {
        assumptions: projectionAssumptionsOf({
            dayBudget,
            evalDayPolicy,
            fundedDayPolicy,
            fundedRrRatio,
            isReplay: replay !== undefined,
            plan,
            rrRatio,
            winrate,
        }),
        buyingPolicy: {
            accountLimit:
                Math.floor(accountLimit / copyAccounts) * copyAccounts,
            isDefaultLimit: bankroll.maxConcurrentAccounts === null,
            liveTransferHazard:
                liveTransferHazard === undefined || liveTransferHazard === 0
                    ? null
                    : liveTransferHazard,
            purchase,
            waitingLimit,
        },
        cardsBoughtP50: percentile(
            perTrial.map((trial) => trial.cardsBought),
            50,
        ),
        cashP10,
        cashP50,
        cashP90,
        cumulativeSpendP10,
        cumulativeSpendP50,
        cumulativeSpendP90,
        days,
        finalNetP50: percentile(finalNets, 50),
        measuredCycleDays:
            cycleDaysSamples.length === 0
                ? null
                : cycleDaysSamples.reduce((sum, value) => sum + value, 0) /
                  cycleDaysSamples.length,
        pathRuin: fraction(ruinCount / trials),
        payoutP10,
        payoutP50,
        payoutP90,
        pFinalNetNegative: fraction(finalNetNegativeCount / trials),
        trials,
        withdrawnP10,
        withdrawnP50,
        withdrawnP90,
    };
}

function declaredPhaseDayPolicy(
    inputs: BankrollTimelineInputs,
    phase: TradingPhase,
): DayPolicy | undefined {
    switch (phase) {
        case TradingPhase.Eval: {
            return inputs.evalDayPolicy;
        }
        case TradingPhase.Funded: {
            return inputs.fundedDayPolicy;
        }
    }
}

function idleSessionLimitOf(plan: Plan): null | number {
    const idleDays =
        plan.maxConsecutiveIdleDaysFor(TradingPhase.Eval) ??
        plan.maxConsecutiveIdleDays;
    return idleDays === null
        ? (plan.calendarWeekInactivity?.sessionsPerWeek ?? null)
        : sessionDaysForCalendarDays(idleDays);
}

function purchaseOutlookOf(
    plan: Plan,
    { monthlyBudget, roundBudget, startingBankroll }: BankrollPolicy,
    { activation, purchase }: BankrollPrices,
): PurchaseOutlook {
    const reserve = plan.isInstantFunded ? 0 : activation;
    const attempt = dollars(purchase + reserve);
    const attemptCost =
        reserve > 0
            ? PurchaseCostKind.EvaluationAndActivation
            : PurchaseCostKind.Evaluation;
    const limits: readonly (readonly [
        PurchaseLimitKind,
        Dollars | null,
        PurchaseCostKind,
        number,
    ])[] = [
        [PurchaseLimitKind.Bankroll, startingBankroll, attemptCost, attempt],
        [PurchaseLimitKind.RoundBudget, roundBudget, attemptCost, attempt],
        [
            PurchaseLimitKind.MonthlyBudget,
            monthlyBudget,
            PurchaseCostKind.Evaluation,
            purchase,
        ],
        [
            PurchaseLimitKind.MonthlyBudget,
            monthlyBudget,
            PurchaseCostKind.Activation,
            reserve,
        ],
    ];
    for (const [limit, available, cost, needed] of limits) {
        if (available === null || needed <= available) continue;
        return {
            available,
            cost,
            kind: PurchaseOutlookKind.Nothing,
            limit,
            needed: dollars(needed),
        };
    }
    const window = timedWindowOf(plan.activationWindow);
    return monthlyBudget === null ||
        window === null ||
        attempt <= monthlyBudget ||
        sessionDaysForCalendarDays(window.days) >= TRADING_DAYS_PER_MONTH
        ? { kind: PurchaseOutlookKind.Covered }
        : {
              budget: monthlyBudget,
              kind: PurchaseOutlookKind.AtRisk,
              needed: attempt,
              windowDays: window.days,
          };
}

function resolvePhaseDayPolicy(
    inputs: BankrollTimelineInputs,
    phase: TradingPhase,
    stopRule: DayStopRule,
): DayPolicy {
    const declared = declaredPhaseDayPolicy(inputs, phase);
    if (declared === undefined) {
        const isFunded = phase === TradingPhase.Funded;
        const riskPerTrade = isFunded
            ? (inputs.fundedRiskPerTrade ?? inputs.riskPerTrade)
            : inputs.riskPerTrade;
        const tradesPerDay = isFunded
            ? (inputs.fundedTradesPerDay ?? inputs.tradesPerDay)
            : inputs.tradesPerDay;
        return flatDayPolicy(
            riskPerTrade,
            tradesPerDay,
            stopRule,
            policySizingOf(phase),
        );
    }
    assertDeclaredSizingMatchesPhase(inputs, declared, phase);
    return declared;
}

function waitingLimitOf(plan: Plan): null | WaitingLimit {
    const { activationWindow } = plan;
    const idle = idleSessionLimitOf(plan);
    const idleLimit: null | WaitingLimit =
        idle === null ? null : { kind: WaitingLimitKind.Idle, sessions: idle };
    switch (activationWindow?.kind) {
        case ActivationWindowKind.AtLeast: {
            const { days } = activationWindow;
            return {
                days,
                kind: WaitingLimitKind.AtLeast,
                sessions: sessionDaysForCalendarDays(days),
            };
        }
        case ActivationWindowKind.Closes: {
            const sessions = sessionDaysForCalendarDays(activationWindow.days);
            return sessions <= (idle ?? Infinity)
                ? { kind: WaitingLimitKind.Activation, sessions }
                : idleLimit;
        }
        case ActivationWindowKind.Kept: {
            return { kind: WaitingLimitKind.Kept };
        }
        case undefined: {
            return idleLimit;
        }
    }
}
