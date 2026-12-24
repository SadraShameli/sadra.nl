import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core/constants';
import { type DayPolicy } from '~/lib/prop-calculator/core/DayPolicy';
import {
    activationFee,
    type CouponDiscounts,
    evalCheckoutPrice,
    monthlySubscriptionFee,
    retryFee,
    RetryKind,
    retryPath,
} from '~/lib/prop-calculator/core/FeeSchedule';
import { type Fraction0to1 } from '~/lib/prop-calculator/core/lib/units';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import { hasEvaluationPlace } from '~/lib/prop-calculator/firms/PersonLimits';
import {
    type ReplayCursor,
    type ReplayTally,
    type TradeReplay,
} from '~/lib/prop-calculator/replay';
import { deriveSubSeed, mulberry32, type Rng } from '~/lib/prop-calculator/rng';
import {
    type EvalAttemptResult,
    type LiveTransferOptions,
    liveTransferTimelineOptions,
    runEvalAttempt,
    TradeTotals,
} from '~/lib/prop-calculator/simulator';

import { DatedChargeCursor } from './DatedChargeCursor';
import { runFundedCard } from './fundedCycle';
import {
    drawFromPayoutBudget,
    pooledLifetimePayoutBudget,
    type SharedPayoutBudget,
} from './SharedPayoutBudget';
import {
    type BankrollPolicy,
    type FundedCardOptions,
    type FundedCardResult,
    type PassedEvaluation,
} from './types';

enum CardStage {
    Evaluation = 'evaluation',
    Funded = 'funded',
    Waiting = 'waiting',
}

export interface BankrollPrices {
    readonly activation: number;
    readonly monthly: number;
    readonly purchase: number;
    readonly retry: number;
}

export interface BankrollTrialContext {
    readonly bankroll: BankrollPolicy;
    readonly cardCapacity: number;
    readonly copyAccounts: number;
    readonly dayBudget: number;
    readonly evalDayPolicy: DayPolicy;
    readonly funded: Omit<
        FundedCardOptions,
        | 'dayOffsetBase'
        | 'liveTransfer'
        | 'maxFundedDays'
        | 'passed'
        | 'replay'
        | 'rng'
    >;
    readonly fundedCapacity: number;
    readonly liveTransferHazard: Fraction0to1 | undefined;
    readonly maxEvalDays: number;
    readonly replay: TradeReplay | undefined;
    readonly replayTally: ReplayTally | undefined;
    readonly seed: number;
    readonly waitingSessionLimit: null | number;
}

export interface BankrollTrialResult {
    readonly cardsBought: number;
    readonly cash: Float64Array;
    readonly cycleDays: null | number;
    readonly isRuined: boolean;
    readonly payout: Float64Array;
    readonly spend: Float64Array;
    readonly withdrawn: Float64Array;
}

interface CardIdentity {
    readonly rng: Rng;
    readonly stream: number;
}

interface EvaluationCard extends CardIdentity {
    readonly attempt: EvalAttemptResult;
    readonly endsOn: number;
    readonly nextRenewalDay: number;
    readonly replay: ReplayCursor | undefined;
    readonly stage: CardStage.Evaluation;
    readonly totals: TradeTotals;
}

interface FundedCard extends CardIdentity {
    readonly life: FundedCardResult;
    paidResets: number;
    payoutIndex: number;
    readonly resets: DatedChargeCursor;
    readonly stage: CardStage.Funded;
    readonly startDay: number;
}

interface KeptAmounts {
    readonly inMonth: number;
    readonly inTotal: number;
}

type OpenCard = EvaluationCard | FundedCard | WaitingCard;

interface PendingCredit {
    readonly amount: number;
    readonly day: number;
}

interface WaitingCard extends CardIdentity {
    readonly passed: PassedEvaluation;
    readonly stage: CardStage.Waiting;
    readonly waitingSince: number;
}

class BankrollTrial {
    private cards: OpenCard[] = [];

    private cardsBought = 0;

    private cash: number;

    private firstPurchaseDay: null | number = null;

    private isRuined = false;

    private lastPayoutDay: null | number = null;

    private readonly liveTransfer: LiveTransferOptions | undefined;

    private monthSpent = 0;

    private paidOut = 0;

    private readonly payoutBudget: null | SharedPayoutBudget;

    private pending: PendingCredit[] = [];

    private readonly prices: BankrollPrices;

    private spent = 0;

    private withdrawn = 0;

    constructor(
        private readonly context: BankrollTrialContext,
        private readonly trial: number,
    ) {
        const { bankroll, copyAccounts, funded } = context;
        const { discounts, plan } = funded;
        this.cash = bankroll.startingBankroll;
        this.liveTransfer = liveTransferTimelineOptions(
            context.liveTransferHazard,
            context.seed,
            trial,
            0,
        );
        this.payoutBudget = pooledLifetimePayoutBudget(plan);
        this.prices = bankrollPricesOf(plan, discounts, copyAccounts);
    }

    private activateWaiting(day: number): void {
        for (const card of this.cardsWaiting()) {
            if (
                this.countOf(CardStage.Funded) >= this.context.fundedCapacity ||
                !this.canPay(this.prices.activation)
            ) {
                return;
            }
            this.pay(this.prices.activation);
            this.cards = this.cards.filter((other) => other !== card);
            this.startFunded(card, card.passed, day);
        }
    }

    private advanceFunded(card: FundedCard, day: number): boolean {
        const { bankroll, copyAccounts } = this.context;
        const localDay = day - card.startDay;
        const due = card.resets.paidThrough(localDay) * copyAccounts;
        const resetPrice = due - card.paidResets;
        if (resetPrice > 0) {
            if (!this.canPay(resetPrice)) return false;
            this.pay(resetPrice);
            card.paidResets = due;
        }
        for (
            let event = card.life.payouts[card.payoutIndex];
            event?.dayOffset === localDay;
            event = card.life.payouts[card.payoutIndex]
        ) {
            card.payoutIndex += 1;
            const amount = drawFromPayoutBudget(
                this.payoutBudget,
                event.amount * copyAccounts,
            );
            if (amount <= 0) continue;
            this.pending.push({ amount, day: day + bankroll.payoutLagDays });
        }
        return localDay < card.life.days || card.life.isAliveAtHorizon;
    }

    private buy(day: number): void {
        const { isInstantFunded } = this.context.funded.plan;
        while (this.canBuy(day)) {
            const stream = this.leastHeldStream();
            const identity: CardIdentity = {
                rng: mulberry32(
                    deriveSubSeed(
                        this.context.seed,
                        this.trial,
                        this.cardsBought,
                    ),
                ),
                stream,
            };
            this.pay(this.prices.purchase);
            this.firstPurchaseDay ??= day;
            this.cardsBought += 1;
            const card = this.evaluationOf(
                identity,
                new TradeTotals(),
                this.replayFrom(day, stream),
                day,
                day + TRADING_DAYS_PER_MONTH,
            );
            if (isInstantFunded) {
                this.startFunded(identity, passedOf(card), day);
            } else {
                this.cards.push(card);
            }
        }
    }

    private canBuy(day: number): boolean {
        const { cardCapacity, copyAccounts, funded } = this.context;
        const { plan } = funded;
        const { isInstantFunded: isInstant } = plan;
        const held = this.placesTaken();
        const evaluations = this.cards.length - held;
        return (
            this.cards.length < cardCapacity &&
            this.hasFundedPlace() &&
            this.canPayKeeping(
                this.prices.purchase,
                this.keptForOpenCards(day, isInstant ? 0 : 1),
            ) &&
            hasEvaluationPlace(
                plan.id.firm,
                [
                    {
                        evaluations: (evaluations + 1) * copyAccounts - 1,
                        funded: held * copyAccounts,
                        plan,
                    },
                ],
                plan,
            )
        );
    }

    private canPay(amount: number): boolean {
        return this.canPayKeeping(amount, { inMonth: 0, inTotal: 0 });
    }

    private canPayKeeping(
        amount: number,
        { inMonth, inTotal }: KeptAmounts,
    ): boolean {
        const { monthlyBudget, roundBudget } = this.context.bankroll;
        return (
            this.cash >= amount + inTotal &&
            (monthlyBudget === null ||
                this.monthSpent + amount + inMonth <= monthlyBudget) &&
            (roundBudget === null ||
                this.spent + amount + inTotal <= roundBudget)
        );
    }

    private cardsWaiting(): readonly WaitingCard[] {
        return this.cards.filter((card) => card.stage === CardStage.Waiting);
    }

    private countOf(stage: CardStage): number {
        return this.cards.reduce(
            (count, card) => (card.stage === stage ? count + 1 : count),
            0,
        );
    }

    private keptForOpenCards(day: number, added: number): KeptAmounts {
        const { activation, monthly, purchase } = this.prices;
        const { monthlyBudget } = this.context.bankroll;
        const monthEnd =
            (Math.floor(day / TRADING_DAYS_PER_MONTH) + 1) *
            TRADING_DAYS_PER_MONTH;
        const evaluations = this.cards.filter(
            (card) => card.stage === CardStage.Evaluation,
        );
        const renewals = evaluations.filter(
            (card) => card.nextRenewalDay < monthEnd,
        ).length;
        const open = evaluations.length + this.countOf(CardStage.Waiting);
        const isAttemptInMonth =
            monthlyBudget === null || purchase + activation <= monthlyBudget;
        return {
            inMonth:
                (open + (isAttemptInMonth ? added : 0)) * activation +
                renewals * monthly,
            inTotal: (open + added) * activation,
        };
    }

    private creditPayouts(day: number): void {
        const { reinvestFraction } = this.context.bankroll;
        const later: PendingCredit[] = [];
        for (const credit of this.pending) {
            if (credit.day !== day) {
                later.push(credit);
                continue;
            }
            this.cash += reinvestFraction * credit.amount;
            this.withdrawn += (1 - reinvestFraction) * credit.amount;
            this.paidOut += credit.amount;
            this.lastPayoutDay = day;
        }
        this.pending = later;
    }

    private evaluationOf(
        identity: CardIdentity,
        totals: TradeTotals,
        replay: ReplayCursor | undefined,
        day: number,
        nextRenewalDay: number,
    ): EvaluationCard {
        const { evalDayPolicy, funded, maxEvalDays } = this.context;
        const attempt = runEvalAttempt({
            commission: funded.commission,
            dayPolicy: evalDayPolicy,
            idleDayProbability: funded.idleDayProbability,
            maxEvalDays,
            plan: funded.plan,
            positionSizing: funded.positionSizing,
            replay,
            rng: identity.rng,
            rrRatio: funded.rrRatio,
            rungSizing: funded.rungSizing,
            shouldCaptureEquity: false,
            totals,
            winrate: funded.winrate,
        });
        return {
            ...identity,
            attempt,
            endsOn: day + attempt.days,
            nextRenewalDay,
            replay,
            stage: CardStage.Evaluation,
            totals,
        };
    }

    private hasFundedPlace(): boolean {
        return this.placesTaken() < this.context.fundedCapacity;
    }

    private hasWaitedTooLong(card: WaitingCard, day: number): boolean {
        const { waitingSessionLimit } = this.context;
        return (
            waitingSessionLimit !== null &&
            day - card.waitingSince >= waitingSessionLimit
        );
    }

    private isOutOfMoney(): boolean {
        const { activation, purchase } = this.prices;
        const { isInstantFunded } = this.context.funded.plan;
        const freshStart = isInstantFunded ? purchase : purchase + activation;
        const isOnlyWaiting = this.cards.every(
            (card) => card.stage === CardStage.Waiting,
        );
        return (
            isOnlyWaiting &&
            this.pending.length === 0 &&
            this.cash < (this.cards.length > 0 ? activation : freshStart)
        );
    }

    private leastHeldStream(): number {
        const { replay } = this.context;
        if (replay === undefined) return 0;
        const held = Array.from({ length: replay.streams }, () => 0);
        for (const { stream } of this.cards) {
            held[stream] = (held[stream] ?? 0) + 1;
        }
        return held.indexOf(Math.min(...held));
    }

    private pay(amount: number): void {
        this.cash -= amount;
        this.spent += amount;
        this.monthSpent += amount;
    }

    private placesTaken(): number {
        return this.countOf(CardStage.Funded) + this.countOf(CardStage.Waiting);
    }

    private replayFrom(day: number, stream: number): ReplayCursor | undefined {
        const { funded, replay, replayTally, seed } = this.context;
        return replay?.cursor({
            plan: funded.plan,
            seed,
            startDay: day,
            stream,
            tally: replayTally,
            trial: this.trial,
        });
    }

    private retry(card: EvaluationCard, day: number): void {
        const { discounts, plan } = this.context.funded;
        const isReset = retryPath(plan.fees, discounts) === RetryKind.Reset;
        const isRenewalToday = isReset && card.nextRenewalDay === day;
        const price =
            this.prices.retry + (isRenewalToday ? this.prices.monthly : 0);
        if (
            card.attempt.days === 0 ||
            !this.hasFundedPlace() ||
            !this.canPayKeeping(price, this.keptForOpenCards(day, 1))
        ) {
            return;
        }
        if (day >= this.context.dayBudget) {
            this.cards.push(card);
            return;
        }
        this.pay(price);
        this.cards.push(
            this.evaluationOf(
                { rng: card.rng, stream: card.stream },
                card.totals,
                card.replay,
                day,
                isReset && !isRenewalToday
                    ? card.nextRenewalDay
                    : day + TRADING_DAYS_PER_MONTH,
            ),
        );
    }

    private settle(day: number): void {
        const failed: EvaluationCard[] = [];
        this.cards = this.cards.flatMap((card): OpenCard[] => {
            switch (card.stage) {
                case CardStage.Evaluation: {
                    if (day < card.endsOn) return this.renewed(card, day);
                    if (card.attempt.outcome === 'passed') {
                        return [
                            {
                                passed: passedOf(card),
                                rng: card.rng,
                                stage: CardStage.Waiting,
                                stream: card.stream,
                                waitingSince: day,
                            },
                        ];
                    }
                    failed.push(card);
                    return [];
                }
                case CardStage.Funded: {
                    return this.advanceFunded(card, day) ? [card] : [];
                }
                case CardStage.Waiting: {
                    return this.hasWaitedTooLong(card, day) ? [] : [card];
                }
            }
        });
        for (const card of failed) this.retry(card, day);
    }

    private renewed(card: EvaluationCard, day: number): OpenCard[] {
        const { monthly } = this.prices;
        if (monthly === 0 || card.nextRenewalDay !== day) return [card];
        if (!this.canPay(monthly)) return [];
        this.pay(monthly);
        return [{ ...card, nextRenewalDay: day + TRADING_DAYS_PER_MONTH }];
    }

    private startFunded(
        identity: CardIdentity,
        passed: PassedEvaluation,
        day: number,
    ): void {
        const life = runFundedCard({
            ...this.context.funded,
            dayOffsetBase: 0,
            liveTransfer: this.liveTransfer,
            maxFundedDays: this.context.dayBudget - day,
            passed,
            replay: this.replayFrom(day, identity.stream),
            rng: identity.rng,
        });
        this.cards.push({
            life,
            paidResets: 0,
            payoutIndex: 0,
            resets: new DatedChargeCursor(life.resetCharges),
            rng: identity.rng,
            stage: CardStage.Funded,
            startDay: day,
            stream: identity.stream,
        });
    }

    run(): BankrollTrialResult {
        const { dayBudget } = this.context;
        const cash = new Float64Array(dayBudget + 1);
        const payout = new Float64Array(dayBudget + 1);
        const spend = new Float64Array(dayBudget + 1);
        const withdrawn = new Float64Array(dayBudget + 1);
        for (let day = 0; day <= dayBudget; day++) {
            if (day % TRADING_DAYS_PER_MONTH === 0) this.monthSpent = 0;
            this.settle(day);
            this.creditPayouts(day);
            cash[day] = this.cash;
            payout[day] = this.paidOut;
            spend[day] = this.spent;
            withdrawn[day] = this.withdrawn;
            this.isRuined ||= this.isOutOfMoney();
            if (day === dayBudget) break;
            this.activateWaiting(day);
            this.buy(day);
        }
        return {
            cardsBought: this.cardsBought,
            cash,
            cycleDays:
                this.firstPurchaseDay === null || this.lastPayoutDay === null
                    ? null
                    : this.lastPayoutDay - this.firstPurchaseDay,
            isRuined: this.isRuined,
            payout,
            spend,
            withdrawn,
        };
    }
}

export function bankrollPricesOf(
    plan: Plan,
    discounts: CouponDiscounts | undefined,
    copyAccounts: number,
): BankrollPrices {
    const activation = activationFee(plan.fees, discounts) * copyAccounts;
    const checkout = evalCheckoutPrice(plan.fees, discounts) * copyAccounts;
    return {
        activation,
        monthly: monthlySubscriptionFee(plan.fees, discounts) * copyAccounts,
        purchase: plan.isInstantFunded ? checkout + activation : checkout,
        retry: retryFee(plan.fees, discounts) * copyAccounts,
    };
}

export function runBankrollTrial(
    context: BankrollTrialContext,
    trial: number,
): BankrollTrialResult {
    return new BankrollTrial(context, trial).run();
}

function passedOf(card: EvaluationCard): PassedEvaluation {
    return {
        state: card.attempt.state,
        streak: card.attempt.streak,
        totals: card.totals,
    };
}
