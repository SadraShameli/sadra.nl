import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core/constants';
import {
    type DayPolicy,
    type DayStopRule,
    DayStopRuleKind,
    DEFAULT_RUNG_SIZING,
    flatDayPolicy,
    policySizingOf,
    type RungSizing,
} from '~/lib/prop-calculator/core/DayPolicy';
import {
    activationFee,
    type CouponDiscounts,
    initialEvalFee,
} from '~/lib/prop-calculator/core/FeeSchedule';
import {
    type Dollars,
    dollars,
    fraction,
    type Fraction0to1,
} from '~/lib/prop-calculator/core/lib/units';
import { type PayoutRequestPolicy } from '~/lib/prop-calculator/core/PayoutRequestPolicy';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import {
    type PositionSizingConfig,
    resolvePositionSizing,
} from '~/lib/prop-calculator/core/PositionSizing';
import { TradingPhase } from '~/lib/prop-calculator/core/TradingPhase';
import {
    type ReplayTally,
    type TradeReplay,
} from '~/lib/prop-calculator/replay';
import { deriveSubSeed, mulberry32 } from '~/lib/prop-calculator/rng';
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

import { CardChargeCursor } from './DatedChargeCursor';
import { runEvalToFundedCycle } from './fundedCycle';
import {
    drawFromPayoutBudget,
    pooledLifetimePayoutBudget,
    type SharedPayoutBudget,
} from './SharedPayoutBudget';
import {
    type BankrollPolicy,
    type BankrollTimelineInputs,
    type BankrollTimelineResult,
    type CardResult,
    DEFAULT_DAY_BUDGET,
} from './types';

interface CardPurchaseContext {
    attemptCost: number;
    bankroll: BankrollPolicy;
    commission: Dollars;
    copyAccounts: number;
    cushion: Dollars;
    discounts: CouponDiscounts | undefined;
    effectiveCapacity: number;
    evalDayPolicy: DayPolicy;
    fundedDayPolicy: DayPolicy;
    fundedRrRatio: number;
    idleDayProbability: number | undefined;
    maxEvalDays: number;
    payoutRequestPolicy: PayoutRequestPolicy | undefined;
    plan: Plan;
    positionSizing: null | PositionSizingConfig;
    replay: TradeReplay | undefined;
    replayTally: ReplayTally | undefined;
    requestSize: Dollars | undefined;
    rrRatio: number;
    rungSizing: RungSizing;
    seed: number;
    winrate: Fraction0to1;
}

interface OpenCard {
    card: CardResult;
    chargeCursor: CardChargeCursor;
    ended: boolean;
    paidSoFar: number;
    payoutCursor: number;
    purchaseDay: number;
    stream: number;
}

interface PendingCredit {
    amount: number;
    day: number;
}

interface TrialState {
    cardsBought: number;
    cash: number;
    cumulativePayoutGross: number;
    cumulativeSpend: number;
    firstPurchaseDay: null | number;
    lastPayoutDay: null | number;
    monthIndex: number;
    monthSpent: number;
    open: OpenCard[];
    payoutBudget: null | SharedPayoutBudget;
    pending: PendingCredit[];
    ruined: boolean;
    withdrawn: number;
}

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
    const attemptCost =
        (initialEvalFee(plan.fees, discounts) +
            activationFee(plan.fees, discounts)) *
        copyAccounts;
    const accountCapacity =
        bankroll.maxConcurrentAccounts === null
            ? plan.maxFundedAccounts
            : Math.min(bankroll.maxConcurrentAccounts, plan.maxFundedAccounts);
    const effectiveCapacity = Math.floor(accountCapacity / copyAccounts);
    if (effectiveCapacity === 0) {
        throw new Error(
            `simulateBankrollTimeline: ${copyAccounts} copied accounts do not fit the ${accountCapacity} accounts one person may hold on ${plan.label}`,
        );
    }

    const perTrialCash: Float64Array[] = [];
    const perTrialSpend: Float64Array[] = [];
    const perTrialPayout: Float64Array[] = [];
    const perTrialWithdrawn: Float64Array[] = [];
    const cardsBoughtByTrial: number[] = [];
    const cycleDaysSamples: number[] = [];
    let ruinCount = 0;
    let finalNetNegativeCount = 0;
    const finalNets: number[] = [];

    for (let t = 0; t < trials; t++) {
        const state: TrialState = {
            cardsBought: 0,
            cash: bankroll.startingBankroll,
            cumulativePayoutGross: 0,
            cumulativeSpend: 0,
            firstPurchaseDay: null,
            lastPayoutDay: null,
            monthIndex: 0,
            monthSpent: 0,
            open: [],
            payoutBudget: pooledLifetimePayoutBudget(plan),
            pending: [],
            ruined: false,
            withdrawn: 0,
        };

        const cashSeries = new Float64Array(dayBudget + 1);
        const spendSeries = new Float64Array(dayBudget + 1);
        const payoutSeries = new Float64Array(dayBudget + 1);
        const withdrawnSeries = new Float64Array(dayBudget + 1);

        for (let day = 0; day <= dayBudget; day++) {
            const month = Math.floor(day / TRADING_DAYS_PER_MONTH);
            if (month !== state.monthIndex) {
                state.monthIndex = month;
                state.monthSpent = 0;
            }

            for (const openCard of state.open) {
                applyOpenCardCharges(
                    state,
                    openCard,
                    day,
                    bankroll,
                    copyAccounts,
                );
            }
            state.open = state.open.filter((openCard) => !openCard.ended);

            const remainingPending: PendingCredit[] = [];
            for (const credit of state.pending) {
                if (credit.day === day) {
                    state.cash += bankroll.reinvestFraction * credit.amount;
                    state.withdrawn +=
                        (1 - bankroll.reinvestFraction) * credit.amount;
                    state.cumulativePayoutGross += credit.amount;
                    state.lastPayoutDay = day;
                } else {
                    remainingPending.push(credit);
                }
            }
            state.pending = remainingPending;

            cashSeries[day] = state.cash;
            spendSeries[day] = state.cumulativeSpend;
            payoutSeries[day] = state.cumulativePayoutGross;
            withdrawnSeries[day] = state.withdrawn;

            if (
                !state.ruined &&
                state.cash < attemptCost &&
                state.pending.length === 0 &&
                state.open.length === 0
            ) {
                state.ruined = true;
            }

            purchaseCards(state, day, dayBudget, t, {
                attemptCost,
                bankroll,
                commission,
                copyAccounts,
                cushion,
                discounts,
                effectiveCapacity,
                evalDayPolicy,
                fundedDayPolicy,
                fundedRrRatio,
                idleDayProbability,
                maxEvalDays,
                payoutRequestPolicy,
                plan,
                positionSizing,
                replay,
                replayTally: inputs.replayTally,
                requestSize,
                rrRatio,
                rungSizing,
                seed,
                winrate,
            });
        }

        perTrialCash.push(cashSeries);
        perTrialSpend.push(spendSeries);
        perTrialPayout.push(payoutSeries);
        perTrialWithdrawn.push(withdrawnSeries);
        cardsBoughtByTrial.push(state.cardsBought);
        if (state.ruined) ruinCount += 1;

        const finalNet = (payoutSeries.at(-1) ?? 0) - (spendSeries.at(-1) ?? 0);
        if (finalNet < 0) finalNetNegativeCount += 1;
        finalNets.push(finalNet);

        if (state.firstPurchaseDay !== null && state.lastPayoutDay !== null) {
            cycleDaysSamples.push(state.lastPayoutDay - state.firstPurchaseDay);
        }
    }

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
        cardsBoughtP50: percentile(cardsBoughtByTrial, 50),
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
        withdrawnP10,
        withdrawnP50,
        withdrawnP90,
    };
}

function applyOpenCardCharges(
    state: TrialState,
    openCard: OpenCard,
    day: number,
    bankroll: BankrollPolicy,
    copyAccounts: number,
): void {
    if (openCard.ended) return;
    const localDay = day - openCard.purchaseDay;
    if (localDay < 1) return;
    const { card } = openCard;
    const dueThrough =
        openCard.chargeCursor.paidThrough(localDay) * copyAccounts;
    const incremental = dueThrough - openCard.paidSoFar;
    if (incremental > 0) {
        const isOverMonthlyBudget =
            bankroll.monthlyBudget !== null &&
            state.monthSpent + incremental > bankroll.monthlyBudget;
        const isOverRoundBudget =
            bankroll.roundBudget !== null &&
            state.cumulativeSpend + incremental > bankroll.roundBudget;
        if (
            isOverMonthlyBudget ||
            isOverRoundBudget ||
            state.cash < incremental
        ) {
            openCard.ended = true;
            return;
        }
        state.cash -= incremental;
        state.cumulativeSpend += incremental;
        state.monthSpent += incremental;
        openCard.paidSoFar = dueThrough;
    }
    while (
        openCard.payoutCursor < card.payouts.length &&
        card.payouts[openCard.payoutCursor]?.dayOffset === localDay
    ) {
        const event = card.payouts[openCard.payoutCursor];
        openCard.payoutCursor += 1;
        if (event === undefined) continue;
        const amount = drawFromPayoutBudget(
            state.payoutBudget,
            event.amount * copyAccounts,
        );
        if (amount <= 0) continue;
        state.pending.push({ amount, day: day + bankroll.payoutLagDays });
    }
    if (localDay >= card.totalDays) openCard.ended = true;
}

function canAffordAnotherCard(
    state: TrialState,
    context: CardPurchaseContext,
    reserved: number,
    reservedMonth: number,
    reservedSpend: number,
): boolean {
    const { attemptCost, bankroll, effectiveCapacity } = context;
    const hasMonthlyRoom =
        bankroll.monthlyBudget === null ||
        state.monthSpent + reservedMonth + attemptCost <=
            bankroll.monthlyBudget;
    const hasRoundRoom =
        bankroll.roundBudget === null ||
        state.cumulativeSpend + reservedSpend + attemptCost <=
            bankroll.roundBudget;
    return (
        state.open.length < effectiveCapacity &&
        state.cash - reserved >= attemptCost &&
        hasMonthlyRoom &&
        hasRoundRoom
    );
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

function leastHeldStream(
    state: TrialState,
    replay: TradeReplay | undefined,
): number {
    if (replay === undefined) return 0;
    const held = Array.from({ length: replay.streams }, () => 0);
    for (const { stream } of state.open) held[stream] = (held[stream] ?? 0) + 1;
    return held.indexOf(Math.min(...held));
}

function purchaseCards(
    state: TrialState,
    day: number,
    dayBudget: number,
    trialIndex: number,
    context: CardPurchaseContext,
): void {
    if (dayBudget - day < 1) return;
    const { attemptCost } = context;
    let reserved = 0;
    let reservedMonth = 0;
    let reservedSpend = 0;
    while (
        canAffordAnotherCard(
            state,
            context,
            reserved,
            reservedMonth,
            reservedSpend,
        )
    ) {
        const remaining = dayBudget - day;
        const rng = mulberry32(
            deriveSubSeed(context.seed, trialIndex, state.cardsBought),
        );
        const stream = leastHeldStream(state, context.replay);
        const card = runEvalToFundedCycle({
            cardDayBudget: remaining,
            commission: context.commission,
            discounts: context.discounts,
            evalDayPolicy: context.evalDayPolicy,
            fundedDayPolicy: context.fundedDayPolicy,
            fundedRrRatio: context.fundedRrRatio,
            idleDayProbability: context.idleDayProbability,
            maxEvalDays: context.maxEvalDays,
            maxFundedDays: remaining,
            minRetainedCushion: context.cushion,
            payoutRequestPolicy: context.payoutRequestPolicy,
            payoutRequestSize: context.requestSize,
            plan: context.plan,
            positionSizing: context.positionSizing,
            replay: context.replay?.cursor({
                plan: context.plan,
                seed: context.seed,
                startDay: day,
                stream,
                tally: context.replayTally,
                trial: trialIndex,
            }),
            retryAffordabilityCheck: retryAffordabilityCheckFor(
                state,
                context,
                reserved,
                reservedMonth,
                reservedSpend,
            ),
            rng,
            rrRatio: context.rrRatio,
            rungSizing: context.rungSizing,
            winrate: context.winrate,
        });
        const evalRetrySpendTotal = card.evalRetryCharges.reduce(
            (sum, charge) => sum + charge.fee,
            0,
        );
        state.open.push({
            card,
            chargeCursor: new CardChargeCursor({
                evalDays: card.evalDays,
                evalRetryCharges: card.evalRetryCharges,
                fundedResetCharges: card.fundedResetCharges,
                spreadEvalCost: card.evalCost - evalRetrySpendTotal,
            }),
            ended: false,
            paidSoFar: 0,
            payoutCursor: 0,
            purchaseDay: day,
            stream,
        });
        state.firstPurchaseDay ??= day;
        state.cardsBought += 1;
        reserved += attemptCost;
        reservedMonth += attemptCost;
        reservedSpend += attemptCost;
    }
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

function retryAffordabilityCheckFor(
    state: TrialState,
    context: CardPurchaseContext,
    reservedAtPurchase: number,
    reservedMonthAtPurchase: number,
    reservedSpendAtPurchase: number,
): (fee: number) => boolean {
    let committed = 0;
    return (accountFee: number): boolean => {
        const { bankroll, copyAccounts } = context;
        const fee = accountFee * copyAccounts;
        const hasCash = state.cash >= reservedAtPurchase + committed + fee;
        const hasMonthlyRoom =
            bankroll.monthlyBudget === null ||
            state.monthSpent + reservedMonthAtPurchase + committed + fee <=
                bankroll.monthlyBudget;
        const hasRoundRoom =
            bankroll.roundBudget === null ||
            state.cumulativeSpend + reservedSpendAtPurchase + committed + fee <=
                bankroll.roundBudget;
        if (!hasCash || !hasMonthlyRoom || !hasRoundRoom) return false;
        committed += fee;
        return true;
    };
}
