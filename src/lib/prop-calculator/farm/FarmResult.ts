import { TRADING_DAYS_PER_MONTH } from '~/lib/prop-calculator/core/constants';
import { serializePlanId } from '~/lib/prop-calculator/core/PlanId';
import {
    binomialStandardError,
    type Estimate,
    meanStandardError,
    percentile,
} from '~/lib/prop-calculator/stats';

import { type FarmSegments } from './FarmSegments';
import {
    type FarmPlan,
    type FarmRules,
    type PlanMoney,
    runFarmTrial,
    type TrialMoney,
} from './FarmSimulation';

export interface FarmPlanResult extends PlanMoney {
    readonly payoutLagDays: number;
    readonly plan: string;
}

export interface FarmResult {
    readonly firstPayoutDayP50: null | number;
    readonly fundedAccountsHeld: number;
    readonly losing: LosingShares;
    readonly mostLostInOneDay: number;
    readonly netPerMonth: Estimate;
    readonly netPerMonthP10: number;
    readonly netPerMonthP50: number;
    readonly netPerMonthP90: number;
    readonly noPayoutShare: number;
    readonly paidPerMonth: number;
    readonly perPlan: readonly FarmPlanResult[];
    readonly reserveP50: number;
    readonly reserveP95: number;
    readonly signals: SignalShareResult;
    readonly spentPerMonth: number;
    readonly trials: number;
    readonly unspentShare: null | number;
}

export interface LosingShares {
    readonly halfYear: number;
    readonly month: number;
    readonly monthAfterFirstQuarter: number;
    readonly quarter: number;
    readonly year: Estimate;
}

export interface SignalShareResult {
    readonly belowOneContract: number;
    readonly dayOver: number;
    readonly noRoom: number;
    readonly taken: number;
}

const MONTHS_PER_QUARTER = 3;
const MONTHS_PER_HALF_YEAR = 6;

export function runFarm(
    plans: readonly FarmPlan[],
    segments: FarmSegments,
    rules: FarmRules,
    trials: number,
): FarmResult {
    const months = rules.horizonDays / TRADING_DAYS_PER_MONTH;
    const nets: number[] = [];
    const reserves: number[] = [];
    const firstPayoutDays: number[] = [];
    const windows = {
        halfYear: new LossCount(MONTHS_PER_HALF_YEAR),
        month: new LossCount(1),
        monthAfterFirstQuarter: new LossCount(1, MONTHS_PER_QUARTER),
        quarter: new LossCount(MONTHS_PER_QUARTER),
    };
    const perPlan = plans.map(({ payoutLagDays, plan }) => ({
        ...NO_MONEY,
        payoutLagDays,
        plan: serializePlanId(plan.id),
    }));
    const signals = { belowOneContract: 0, dayOver: 0, noRoom: 0, taken: 0 };
    let losingYears = 0;
    let fundedDays = 0;
    let mostLost = 0;
    for (let trial = 0; trial < trials; trial++) {
        const money = runFarmTrial(plans, segments, rules, trial);
        const { lowest, net } = cashPathOf(money);
        nets.push(net / months);
        reserves.push(-lowest);
        if (net < 0) losingYears += 1;
        if (money.firstPayoutDay !== null) {
            firstPayoutDays.push(money.firstPayoutDay + 1);
        }
        for (const window of Object.values(windows)) {
            window.add(money.dailyNet);
        }
        fundedDays += money.fundedDays;
        mostLost += money.mostLostInOneDay;
        for (const key of SIGNAL_KEYS) signals[key] += money.signals[key];
        for (const [item, own] of money.perPlan.entries()) {
            const total = perPlan[item];
            if (total === undefined) continue;
            for (const key of MONEY_KEYS) total[key] += own[key] / trials;
        }
    }
    const seen = SIGNAL_KEYS.reduce((sum, key) => sum + signals[key], 0);
    const shareOf = (count: number): number => (seen === 0 ? 0 : count / seen);
    const never = trials - firstPayoutDays.length;
    const firstPayouts = [
        ...firstPayoutDays,
        ...Array.from({ length: never }, () => Infinity),
    ];
    const firstPayoutDayP50 = percentile(firstPayouts, 50);
    const { monthlyBudget } = rules;
    const spentPerMonth =
        perPlan.reduce((sum, { spent }) => sum + spent, 0) / months;
    return {
        firstPayoutDayP50: Number.isFinite(firstPayoutDayP50)
            ? firstPayoutDayP50
            : null,
        fundedAccountsHeld: fundedDays / trials / rules.horizonDays,
        losing: {
            halfYear: windows.halfYear.share,
            month: windows.month.share,
            monthAfterFirstQuarter: windows.monthAfterFirstQuarter.share,
            quarter: windows.quarter.share,
            year: {
                standardError: binomialStandardError(
                    losingYears / trials,
                    trials,
                ),
                value: losingYears / trials,
            },
        },
        mostLostInOneDay: mostLost / trials,
        netPerMonth: meanOf(nets),
        netPerMonthP10: percentile(nets, 10),
        netPerMonthP50: percentile(nets, 50),
        netPerMonthP90: percentile(nets, 90),
        noPayoutShare: never / trials,
        paidPerMonth: perPlan.reduce((sum, { paid }) => sum + paid, 0) / months,
        perPlan,
        reserveP50: percentile(reserves, 50),
        reserveP95: percentile(reserves, 95),
        signals: {
            belowOneContract: shareOf(signals.belowOneContract),
            dayOver: shareOf(signals.dayOver),
            noRoom: shareOf(signals.noRoom),
            taken: shareOf(signals.taken),
        },
        spentPerMonth,
        trials,
        unspentShare:
            monthlyBudget === null ? null : 1 - spentPerMonth / monthlyBudget,
    };
}

const NO_MONEY: PlanMoney = {
    bought: 0,
    funded: 0,
    fundedLost: 0,
    paid: 0,
    passed: 0,
    payouts: 0,
    refused: 0,
    retried: 0,
    spent: 0,
};

const MONEY_KEYS = [
    'bought',
    'funded',
    'fundedLost',
    'paid',
    'passed',
    'payouts',
    'refused',
    'retried',
    'spent',
] as const satisfies readonly (keyof PlanMoney)[];

const SIGNAL_KEYS = ['belowOneContract', 'dayOver', 'noRoom', 'taken'] as const;

class LossCount {
    private losing = 0;

    private seen = 0;

    constructor(
        private readonly monthsPerWindow: number,
        private readonly skippedMonths = 0,
    ) {}

    get share(): number {
        return this.seen === 0 ? 0 : this.losing / this.seen;
    }

    add(dailyNet: Float64Array): void {
        const width = this.monthsPerWindow * TRADING_DAYS_PER_MONTH;
        for (
            let start = this.skippedMonths * TRADING_DAYS_PER_MONTH;
            start + width <= dailyNet.length;
            start += width
        ) {
            let net = 0;
            for (let day = start; day < start + width; day++) {
                net += dailyNet[day] ?? 0;
            }
            this.seen += 1;
            if (net < 0) this.losing += 1;
        }
    }
}

function cashPathOf(money: TrialMoney): { lowest: number; net: number } {
    let net = 0;
    let lowest = 0;
    for (const amount of money.dailyNet) {
        net += amount;
        lowest = Math.min(lowest, net);
    }
    return { lowest, net };
}

function meanOf(values: readonly number[]): Estimate {
    let sum = 0;
    let squaredSum = 0;
    for (const value of values) {
        sum += value;
        squaredSum += value * value;
    }
    return {
        standardError: meanStandardError(sum, squaredSum, values.length),
        value: sum / values.length,
    };
}
