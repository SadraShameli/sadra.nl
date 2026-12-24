import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core/constants';
import {
    activationFee,
    evalCheckoutPrice,
    monthlySubscriptionFee,
    retryFee,
    RetryKind,
    retryPath,
} from '~/lib/prop-calculator/core/FeeSchedule';
import { type FirmId } from '~/lib/prop-calculator/core/FirmId';
import { type Plan } from '~/lib/prop-calculator/core/Plan';
import {
    hasEvaluationPlace,
    hasFundedPlace,
    type HeldAccounts,
} from '~/lib/prop-calculator/firms/PersonLimits';
import { type TradeReplay } from '~/lib/prop-calculator/replay';
import { deriveSubSeed, mulberry32 } from '~/lib/prop-calculator/rng';

import { type FarmStage } from './FarmPolicy';
import {
    EvalEnd,
    type EvalSegment,
    type FarmSegments,
    FundedEnd,
    fundedReplayKey,
    type SignalCounts,
} from './FarmSegments';

enum Stage {
    Evaluation = 'evaluation',
    Funded = 'funded',
    Waiting = 'waiting',
}

export interface FarmPlan {
    readonly budgetShare: number;
    readonly evalsPerFreePlace: number;
    readonly evaluation: FarmStage;
    readonly funded: FarmStage;
    readonly payoutKey: string;
    readonly payoutLagDays: number;
    readonly plan: Plan;
    readonly replay: TradeReplay;
    readonly replayKey: string;
}

export interface FarmRefusals {
    readonly closesAccount: boolean;
    readonly share: number;
}

export interface FarmRules {
    readonly horizonDays: number;
    readonly monthlyBudget: null | number;
    readonly refusals: FarmRefusals;
    readonly seed: number;
    readonly startLagDays: number;
}

export interface PlanMoney {
    bought: number;
    funded: number;
    fundedLost: number;
    paid: number;
    passed: number;
    payouts: number;
    refused: number;
    retried: number;
    spent: number;
}

export interface TrialMoney {
    readonly dailyNet: Float64Array;
    readonly dailyPaid: Float64Array;
    readonly firstPayoutDay: null | number;
    readonly fundedDays: number;
    readonly mostLostInOneDay: number;
    readonly perPlan: readonly PlanMoney[];
    readonly signals: SignalCounts;
}

interface EvaluationAccount extends HeldAccount {
    readonly endsOn: number;
    nextRenewalDay: number;
    readonly segment: EvalSegment;
    readonly stage: Stage.Evaluation;
}

interface FundedAccount extends HeldAccount {
    readonly endsOn: number;
    readonly stage: Stage.Funded;
}

interface HeldAccount {
    readonly item: number;
    readonly stream: number;
}

type OpenAccount = EvaluationAccount | FundedAccount | WaitingAccount;

interface WaitingAccount extends HeldAccount {
    readonly stage: Stage.Waiting;
}

const PRICE_TOLERANCE = 1e-6;
const REFUSAL_SEED_OFFSET = 902_821;

class FarmTrial {
    private accounts: OpenAccount[] = [];

    private readonly dailyNet: Float64Array;

    private readonly dailyPaid: Float64Array;

    private firstPayoutDay: null | number = null;

    private fundedDays = 0;

    private fundedStarted = 0;

    private readonly lostOn = new Map<number, number>();

    private moneyLeft: number;

    private readonly perPlan: PlanMoney[];

    private readonly signals = {
        belowOneContract: 0,
        dayOver: 0,
        noRoom: 0,
        taken: 0,
    };

    constructor(
        private readonly plans: readonly FarmPlan[],
        private readonly segments: FarmSegments,
        private readonly rules: FarmRules,
        private readonly trial: number,
    ) {
        this.dailyNet = new Float64Array(rules.horizonDays);
        this.dailyPaid = new Float64Array(rules.horizonDays);
        this.moneyLeft = rules.monthlyBudget === null ? Infinity : 0;
        this.perPlan = plans.map(() => ({
            bought: 0,
            funded: 0,
            fundedLost: 0,
            paid: 0,
            passed: 0,
            payouts: 0,
            refused: 0,
            retried: 0,
            spent: 0,
        }));
    }

    private addSignals(counts: SignalCounts): void {
        this.signals.belowOneContract += counts.belowOneContract;
        this.signals.dayOver += counts.dayOver;
        this.signals.noRoom += counts.noRoom;
        this.signals.taken += counts.taken;
    }

    private beginEvaluation(
        item: number,
        stream: number,
        day: number,
        nextRenewalDay: number,
    ): void {
        const startDay = day + this.rules.startLagDays;
        if (startDay >= this.rules.horizonDays) return;
        const { evaluation, plan, replay, replayKey } = this.planAt(item);
        const segment = this.segments.evaluation({
            plan,
            replay,
            replayKey,
            stage: evaluation,
            startDay,
            stream,
            trial: this.trial,
        });
        this.addSignals(segment.signals);
        this.accounts.push({
            endsOn: startDay + segment.days,
            item,
            nextRenewalDay,
            segment,
            stage: Stage.Evaluation,
            stream,
        });
    }

    private beginFunded(item: number, stream: number, day: number): void {
        const { horizonDays, refusals, seed, startLagDays } = this.rules;
        const startDay = day + startLagDays;
        const money = this.moneyOf(item);
        money.funded += 1;
        const refusalRng = mulberry32(
            deriveSubSeed(
                seed + REFUSAL_SEED_OFFSET,
                this.trial,
                this.fundedStarted,
            ),
        );
        this.fundedStarted += 1;
        if (startDay >= horizonDays) return;
        const { funded, payoutKey, payoutLagDays, plan, replay, replayKey } =
            this.planAt(item);
        const life = this.segments.fundedLife({
            plan,
            replay,
            replayKey: fundedReplayKey(replayKey, payoutKey),
            stage: funded,
            startDay,
            stream,
            trial: this.trial,
        });
        this.addSignals(life.signals);
        let endsOn = startDay + life.days;
        let isLost = life.end === FundedEnd.Lost;
        for (const payout of life.payouts) {
            const paidOn = startDay + payout.day - 1;
            const isRefused =
                refusals.share > 0 && refusalRng() < refusals.share;
            if (!isRefused) {
                this.receive(item, paidOn + payoutLagDays, payout.amount);
                continue;
            }
            money.refused += 1;
            if (refusals.closesAccount) {
                endsOn = paidOn + 1;
                isLost = false;
                break;
            }
        }
        if (isLost) {
            money.fundedLost += 1;
            this.recordLoss(endsOn - 1);
        }
        this.fundedDays += Math.min(endsOn, horizonDays) - startDay;
        this.accounts.push({ endsOn, item, stage: Stage.Funded, stream });
    }

    private buy(day: number): void {
        for (;;) {
            const item = this.nextToBuy(day);
            if (item === null) return;
            const { plan } = this.planAt(item);
            const stream = this.leastHeldStream(item);
            this.pay(item, day, evalCheckoutPrice(plan.fees));
            this.moneyOf(item).bought += 1;
            if (plan.isInstantFunded) {
                this.beginFunded(item, stream, day);
            } else {
                this.beginEvaluation(
                    item,
                    stream,
                    day,
                    day + TRADING_DAYS_PER_MONTH,
                );
            }
        }
    }

    private canBuy(item: number, day: number): boolean {
        const { evalsPerFreePlace, plan } = this.planAt(item);
        const held = this.heldAt(plan);
        const { horizonDays, startLagDays } = this.rules;
        if (day + startLagDays >= horizonDays || !hasFundedPlace(held, plan)) {
            return false;
        }
        let free = 1;
        for (const { funded, plan: other } of held) {
            free -= funded / other.maxFundedAccounts;
        }
        return (
            hasEvaluationPlace(plan.id.firm, held, plan) &&
            this.placesAskedFor(plan.id.firm) +
                1 / (plan.maxFundedAccounts * evalsPerFreePlace) <=
                free + PRICE_TOLERANCE
        );
    }

    private canPay(price: number, monthlyFee: number, day: number): boolean {
        const { monthlyBudget } = this.rules;
        if (monthlyBudget === null) return true;
        const monthEnd =
            (Math.floor(day / TRADING_DAYS_PER_MONTH) + 1) *
            TRADING_DAYS_PER_MONTH;
        let dueThisMonth = 0;
        let dueEveryMonth = monthlyFee;
        for (const account of this.accounts) {
            if (account.stage !== Stage.Evaluation) continue;
            const fee = monthlyFeeOf(this.planAt(account.item).plan);
            dueEveryMonth += fee;
            if (account.nextRenewalDay < monthEnd) dueThisMonth += fee;
        }
        return (
            price + dueThisMonth <= this.moneyLeft + PRICE_TOLERANCE &&
            dueEveryMonth <= monthlyBudget + PRICE_TOLERANCE
        );
    }

    private heldAt(plan: Plan): readonly HeldAccounts[] {
        return this.plans.flatMap((own, item): HeldAccounts[] => {
            if (own.plan.id.firm !== plan.id.firm) return [];
            let evaluations = 0;
            let funded = 0;
            for (const account of this.accounts) {
                if (account.item !== item) continue;
                if (account.stage === Stage.Evaluation) evaluations += 1;
                else funded += 1;
            }
            return [{ evaluations, funded, plan: own.plan }];
        });
    }

    private leastHeldStream(item: number): number {
        const { replay } = this.planAt(item);
        const held = Array.from({ length: replay.streams }, () => 0);
        for (const account of this.accounts) {
            if (account.item !== item) continue;
            held[account.stream] = (held[account.stream] ?? 0) + 1;
        }
        return held.indexOf(Math.min(...held));
    }

    private moneyOf(item: number): PlanMoney {
        const money = this.perPlan[item];
        if (money === undefined) throw new RangeError(`No plan ${item}`);
        return money;
    }

    private nextEventAfter(day: number): number {
        let next =
            (Math.floor(day / TRADING_DAYS_PER_MONTH) + 1) *
            TRADING_DAYS_PER_MONTH;
        for (const account of this.accounts) {
            if (account.stage === Stage.Waiting) continue;
            if (account.endsOn > day) next = Math.min(next, account.endsOn);
            if (account.stage === Stage.Evaluation) {
                next = Math.min(next, account.nextRenewalDay);
            }
        }
        return next;
    }

    private nextToBuy(day: number): null | number {
        let best: null | number = null;
        let lowest = Infinity;
        for (const [item, { budgetShare, plan }] of this.plans.entries()) {
            const used = this.moneyOf(item).spent / budgetShare;
            if (!(
                used < lowest &&
                this.canBuy(item, day) &&
                this.canPay(
                    evalCheckoutPrice(plan.fees),
                    monthlyFeeOf(plan),
                    day,
                )
            )) {
                continue;
            }

            best = item;
            lowest = used;
        }
        return best;
    }

    private openMonth(): void {
        const { monthlyBudget } = this.rules;
        if (monthlyBudget === null) return;
        const dearest = Math.max(
            ...this.plans.map(({ plan }) => evalCheckoutPrice(plan.fees)),
        );
        this.moneyLeft = Math.min(this.moneyLeft, dearest) + monthlyBudget;
    }

    private pay(item: number, day: number, amount: number): void {
        this.moneyLeft -= amount;
        this.dailyNet[day] = (this.dailyNet[day] ?? 0) - amount;
        this.moneyOf(item).spent += amount;
    }

    private placesAskedFor(firm: FirmId): number {
        let asked = 0;
        for (const { item, stage } of this.accounts) {
            if (stage !== Stage.Evaluation) continue;
            const { evalsPerFreePlace, plan } = this.planAt(item);
            if (plan.id.firm !== firm) continue;
            asked += 1 / (plan.maxFundedAccounts * evalsPerFreePlace);
        }
        return asked;
    }

    private planAt(item: number): FarmPlan {
        const plan = this.plans[item];
        if (plan === undefined) throw new RangeError(`No plan ${item}`);
        return plan;
    }

    private receive(item: number, day: number, amount: number): void {
        if (day >= this.rules.horizonDays) return;
        this.dailyNet[day] = (this.dailyNet[day] ?? 0) + amount;
        this.dailyPaid[day] = (this.dailyPaid[day] ?? 0) + amount;
        const money = this.moneyOf(item);
        money.paid += amount;
        money.payouts += 1;
        this.firstPayoutDay =
            this.firstPayoutDay === null
                ? day
                : Math.min(this.firstPayoutDay, day);
    }

    private recordLoss(day: number): void {
        this.lostOn.set(day, (this.lostOn.get(day) ?? 0) + 1);
    }

    private renew(day: number): void {
        for (const account of this.accounts) {
            if (
                account.stage !== Stage.Evaluation ||
                account.nextRenewalDay !== day
            ) {
                continue;
            }
            const fee = monthlyFeeOf(this.planAt(account.item).plan);
            if (fee > 0) this.pay(account.item, day, fee);
            account.nextRenewalDay = day + TRADING_DAYS_PER_MONTH;
        }
    }

    private retry(account: EvaluationAccount, day: number): void {
        const { item, stream } = account;
        const { plan } = this.planAt(item);
        const isReset = retryPath(plan.fees) === RetryKind.Reset;
        const price = retryFee(plan.fees);
        const isRenewalToday = isReset && account.nextRenewalDay === day;
        const monthlyFee = monthlyFeeOf(plan);
        if (
            !this.canBuy(item, day) ||
            !this.canPay(
                price + (isRenewalToday ? monthlyFee : 0),
                monthlyFee,
                day,
            )
        ) {
            return;
        }
        this.pay(item, day, price);
        this.moneyOf(item).retried += 1;
        this.beginEvaluation(
            item,
            stream,
            day,
            isReset ? account.nextRenewalDay : day + TRADING_DAYS_PER_MONTH,
        );
    }

    private settle(day: number): void {
        const ended = this.accounts.filter(
            (account) =>
                account.stage !== Stage.Waiting && account.endsOn === day,
        );
        if (ended.length === 0) return;
        this.accounts = this.accounts.filter(
            (account) => !ended.includes(account),
        );
        for (const account of ended) {
            if (account.stage === Stage.Evaluation) {
                this.settleEvaluation(account, day);
            }
        }
    }

    private settleEvaluation(account: EvaluationAccount, day: number): void {
        const { item, segment, stream } = account;
        switch (segment.end) {
            case EvalEnd.GivenUp:
            case EvalEnd.Open: {
                return;
            }
            case EvalEnd.Lost: {
                this.recordLoss(day - 1);
                this.retry(account, day);
                return;
            }
            case EvalEnd.Passed: {
                this.moneyOf(item).passed += 1;
                this.accounts.push({ item, stage: Stage.Waiting, stream });
                return;
            }
        }
    }

    private startWaiting(day: number): void {
        for (const account of this.accounts) {
            if (account.stage !== Stage.Waiting) continue;
            const { item, stream } = account;
            const { plan } = this.planAt(item);
            const others = this.accounts.filter(
                (other) => other.stage !== Stage.Waiting,
            );
            const all = this.accounts;
            this.accounts = others;
            const hasPlace = hasFundedPlace(this.heldAt(plan), plan);
            this.accounts = all;
            const fee = activationFee(plan.fees);
            if (!hasPlace || !this.canPay(fee, 0, day)) continue;
            if (fee > 0) this.pay(item, day, fee);
            this.accounts = this.accounts.filter((other) => other !== account);
            this.beginFunded(item, stream, day);
        }
    }

    run(): TrialMoney {
        const { horizonDays } = this.rules;
        for (let day = 0; day < horizonDays; day = this.nextEventAfter(day)) {
            if (day % TRADING_DAYS_PER_MONTH === 0) this.openMonth();
            this.settle(day);
            this.renew(day);
            this.startWaiting(day);
            this.buy(day);
        }
        return {
            dailyNet: this.dailyNet,
            dailyPaid: this.dailyPaid,
            firstPayoutDay: this.firstPayoutDay,
            fundedDays: this.fundedDays,
            mostLostInOneDay: Math.max(0, ...this.lostOn.values()),
            perPlan: this.perPlan,
            signals: this.signals,
        };
    }
}

export function runFarmTrial(
    plans: readonly FarmPlan[],
    segments: FarmSegments,
    rules: FarmRules,
    trial: number,
): TrialMoney {
    return new FarmTrial(plans, segments, rules, trial).run();
}

function monthlyFeeOf(plan: Plan): number {
    return monthlySubscriptionFee(plan.fees);
}
