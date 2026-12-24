import type { ArgsDef } from 'citty';

import {
    readFraction,
    readLossThreshold,
    readNonNegativeInteger,
    readPositiveInteger,
    readPositiveNumber,
    type TradingInputs,
} from '~/cli/commands/prop/shared';
import {
    dollars,
    type Dollars,
    fraction,
    type Fraction0to1,
    type Plan,
} from '~/lib/prop-calculator';
import {
    type BankrollPolicy,
    type BankrollTimelineInputs,
} from '~/lib/prop-calculator/portfolioTimeline';
import { ReplayTally } from '~/lib/prop-calculator/replay';

export interface BankrollBatchArguments {
    attempts: string;
}

export interface BankrollBatchInputs {
    attempts: number;
}

export interface BankrollCompareArguments {
    capacity?: string;
    'horizon-days': string;
    multiples?: string;
    risks?: string;
    'round-budget'?: string;
    start: string;
}

export interface BankrollCompareInputs {
    capacity: null | number;
    horizonDays: number;
    multiples: null | { cycleDays: number; multiple: number }[];
    risks: null | number[];
    roundBudget: Dollars | null;
    start: Dollars;
}

export interface BankrollCurveArguments {
    budgets: string;
}

export interface BankrollCurveInputs {
    budgets: Dollars[];
}

export interface BankrollLeversArguments {
    bankroll: string;
    'request-sizes'?: string;
    risks?: string;
    'trades-per-day'?: string;
}

export interface BankrollLeversInputs {
    bankroll: Dollars;
    requestSizes: null | number[];
    risks: null | number[];
    tradesPerDay: null | number[];
}

export interface BankrollProjectArguments {
    capacity?: string;
    'horizon-days': string;
    'monthly-budget'?: string;
    'payout-lag-days': string;
    reinvest: string;
    'round-budget'?: string;
    start: string;
    trials: string;
}

export interface BankrollProjectInputs {
    capacity: null | number;
    horizonDays: number;
    monthlyBudget: Dollars | null;
    payoutLagDays: number;
    reinvest: Fraction0to1;
    roundBudget: Dollars | null;
    start: Dollars;
    trials: number;
}

export interface BankrollRiskArguments {
    budget: string;
    'loss-threshold'?: string;
    'pass-rate'?: string;
    'payout-rate'?: string;
}

export interface BankrollRiskInputs {
    budget: Dollars;
    lossThreshold: Fraction0to1 | null;
    passRateOverride: Fraction0to1 | null;
    payoutRateOverride: Fraction0to1 | null;
}

export class BankrollMaxAttemptsRefused extends Error {}

const capacityArgument = {
    capacity: {
        description:
            'Maximum concurrent accounts, evaluations included; omit to hold no more evaluations plus funded accounts than the plan allows funded accounts. The plan maxFundedAccounts always caps the funded accounts',
        type: 'string',
    },
} satisfies ArgsDef;

const roundBudgetArgument = {
    'round-budget': {
        description:
            'Cap on cumulative spend for the whole run (one round); a card that would push spend past it is not bought; omit for no cap',
        type: 'string',
    },
} satisfies ArgsDef;

export const bankrollBatchArguments = {
    attempts: {
        default: '100',
        description: 'Number of paying-eligible attempts in the batch',
        type: 'string',
    },
} satisfies ArgsDef;

export const bankrollCompareArguments = {
    ...capacityArgument,
    'horizon-days': {
        default: '180',
        description: 'Horizon in trading days',
        type: 'string',
    },
    multiples: {
        description:
            'Closed-form multiple@cycleDays pairs, comma separated (e.g. 5@60,3@30); a deterministic illustration only',
        type: 'string',
    },
    risks: {
        description:
            'Eval risk per trade values to compare, comma separated (e.g. 250,500); each is a what-if, priced on the same seed',
        type: 'string',
    },
    ...roundBudgetArgument,
    start: {
        default: '5000',
        description: 'Starting bankroll',
        type: 'string',
    },
} satisfies ArgsDef;

export const bankrollCurveArguments = {
    budgets: {
        default: '5000,10000,20000',
        description:
            'Bankroll budgets to price, comma separated (e.g. 5000,10000,20000)',
        type: 'string',
    },
} satisfies ArgsDef;

export const bankrollLeversArguments = {
    bankroll: {
        default: '2000',
        description: 'Bankroll to price the loss risk at',
        type: 'string',
    },
    'request-sizes': {
        description:
            'Payout-request-size what-ifs, comma separated; the documented request stays the headline (QV-10)',
        type: 'string',
    },
    risks: {
        description: 'Eval risk-per-trade what-ifs, comma separated',
        type: 'string',
    },
    'trades-per-day': {
        description: 'Trades-per-day what-ifs, comma separated',
        type: 'string',
    },
} satisfies ArgsDef;

export const bankrollProjectArguments = {
    ...capacityArgument,
    'horizon-days': {
        default: '180',
        description: 'Projection horizon in trading days',
        type: 'string',
    },
    'monthly-budget': {
        description: 'Cap on spend per calendar month; omit for no cap',
        type: 'string',
    },
    'payout-lag-days': {
        default: '0',
        description:
            'Days between a payout request and its cash credit; 0 is optimistic. Prefer your own measured lag',
        type: 'string',
    },
    reinvest: {
        default: '1',
        description:
            'Fraction [0,1] of each payout reinvested; the rest is withdrawn',
        type: 'string',
    },
    ...roundBudgetArgument,
    start: {
        default: '5000',
        description: 'Starting bankroll',
        type: 'string',
    },
    trials: {
        default: '2000',
        description: 'Monte Carlo trials',
        type: 'string',
    },
} satisfies ArgsDef;

export const bankrollRiskArguments = {
    budget: {
        default: '5000',
        description: 'Bankroll budget',
        type: 'string',
    },
    'loss-threshold': {
        description:
            'Loss-probability threshold (0, 0.5] for the minimum-budget line',
        type: 'string',
    },
    'pass-rate': {
        description:
            'Override the eval pass-per-attempt rate instead of the modeled one; an input, not derived from your win rate, rr and risk',
        type: 'string',
    },
    'payout-rate': {
        description:
            'Override P(attempt pays) instead of the modeled one; an input, not derived from your win rate, rr and risk',
        type: 'string',
    },
} satisfies ArgsDef;

export function assertSingleAttemptPricing(
    inputs: Pick<TradingInputs, 'maxAttempts'>,
): void {
    if (inputs.maxAttempts > 1) {
        throw new BankrollMaxAttemptsRefused(
            `prop bankroll prices every trial as one attempt at the attempt cost, but --max-attempts is ${String(inputs.maxAttempts)}. Leave --max-attempts at 1 and price retries through the plan's retry fee.`,
        );
    }
}

export function readBankrollBatchInputs(
    arguments_: BankrollBatchArguments,
): BankrollBatchInputs {
    return { attempts: readPositiveInteger(arguments_.attempts, 'attempts') };
}

export function readBankrollCompareInputs(
    arguments_: BankrollCompareArguments,
): BankrollCompareInputs {
    return {
        capacity: readCapacity(arguments_.capacity),
        horizonDays: readPositiveInteger(
            arguments_['horizon-days'],
            'horizon-days',
        ),
        multiples:
            arguments_.multiples === undefined
                ? null
                : arguments_.multiples.split(',').map((pair) => {
                      const [multiplePart, cycleDaysPart] = pair.split('@', 2);
                      const multiple = Number(multiplePart);
                      const cycleDays = Number(cycleDaysPart);
                      if (
                          !Number.isFinite(multiple) ||
                          !Number.isFinite(cycleDays) ||
                          cycleDays <= 0
                      ) {
                          throw new TypeError(
                              `Invalid --multiples entry "${pair}": expected multiple@cycleDays`,
                          );
                      }
                      return { cycleDays, multiple };
                  }),
        risks:
            arguments_.risks === undefined
                ? null
                : parsePositiveNumberList(arguments_.risks, 'risks'),
        roundBudget: readRoundBudget(arguments_['round-budget']),
        start: dollars(readPositiveNumber(arguments_.start, 'start')),
    };
}

export function readBankrollCurveInputs(
    arguments_: BankrollCurveArguments,
): BankrollCurveInputs {
    return {
        budgets: parsePositiveNumberList(arguments_.budgets, 'budgets').map(
            (budget) => dollars(budget),
        ),
    };
}

export function readBankrollLeversInputs(
    arguments_: BankrollLeversArguments,
): BankrollLeversInputs {
    return {
        bankroll: dollars(readPositiveNumber(arguments_.bankroll, 'bankroll')),
        requestSizes:
            arguments_['request-sizes'] === undefined
                ? null
                : parsePositiveNumberList(
                      arguments_['request-sizes'],
                      'request-sizes',
                  ),
        risks:
            arguments_.risks === undefined
                ? null
                : parsePositiveNumberList(arguments_.risks, 'risks'),
        tradesPerDay:
            arguments_['trades-per-day'] === undefined
                ? null
                : parsePositiveNumberList(
                      arguments_['trades-per-day'],
                      'trades-per-day',
                  ),
    };
}

export function readBankrollProjectInputs(
    arguments_: BankrollProjectArguments,
): BankrollProjectInputs {
    const monthlyBudget = arguments_['monthly-budget'];
    return {
        capacity: readCapacity(arguments_.capacity),
        horizonDays: readPositiveInteger(
            arguments_['horizon-days'],
            'horizon-days',
        ),
        monthlyBudget:
            monthlyBudget === undefined
                ? null
                : dollars(readPositiveNumber(monthlyBudget, 'monthly-budget')),
        payoutLagDays: readNonNegativeInteger(
            arguments_['payout-lag-days'],
            'payout-lag-days',
        ),
        reinvest: fraction(readFraction(arguments_.reinvest, 'reinvest')),
        roundBudget: readRoundBudget(arguments_['round-budget']),
        start: dollars(readPositiveNumber(arguments_.start, 'start')),
        trials: readPositiveInteger(arguments_.trials, 'trials'),
    };
}

export function readBankrollRiskInputs(
    arguments_: BankrollRiskArguments,
): BankrollRiskInputs {
    const passRate = arguments_['pass-rate'];
    const payoutRate = arguments_['payout-rate'];
    return {
        budget: dollars(readPositiveNumber(arguments_.budget, 'budget')),
        lossThreshold: readLossThreshold(arguments_['loss-threshold']),
        passRateOverride:
            passRate === undefined
                ? null
                : fraction(readFraction(passRate, 'pass-rate')),
        payoutRateOverride:
            payoutRate === undefined
                ? null
                : fraction(readFraction(payoutRate, 'payout-rate')),
    };
}

export function toBankrollTimelineInputs(
    inputs: TradingInputs,
    plan: Plan,
    bankroll: BankrollPolicy,
    horizonDays: number,
    trials: number,
): BankrollTimelineInputs {
    if (inputs.ladder !== null) {
        throw new Error(
            'prop bankroll does not support --ladder: it prices flat eval risk only. Omit --ladder or price the ladder with prop sim instead.',
        );
    }
    const { replayRun } = inputs;
    return {
        bankroll,
        commissionPerRoundTrip:
            replayRun === undefined ? inputs.commissionPerRoundTrip : 0,
        copyAccounts: inputs.copyAccounts,
        dayBudget: horizonDays,
        dayStop: inputs.dayStop,
        discounts: inputs.toCouponDiscounts(),
        fundedRiskPerTrade: inputs.fundedRiskPerTrade,
        fundedRrRatio: inputs.fundedRrRatio,
        fundedTradesPerDay: inputs.fundedTradesPerDay,
        idleDayProbability: inputs.idleDayProbability,
        instrument: inputs.instrument,
        liveTransferHazard: inputs.liveTransferHazard,
        maxEvalDays: inputs.maxEvalDays,
        minRetainedCushion: inputs.minRetainedCushion,
        payoutRequestSize: inputs.payoutRequestSize,
        plan: inputs.effectivePlan(plan),
        ...(replayRun !== undefined && {
            replay: replayRun.replay,
            replayTally: new ReplayTally(),
        }),
        riskPerTrade: inputs.riskPerTrade,
        rrRatio: inputs.rrRatio,
        rungSizing: inputs.rungSizing,
        seed: inputs.seed,
        stopPoints: inputs.stopPoints,
        tradesPerDay: inputs.tradesPerDayFor(plan),
        trials,
        winrate: inputs.winrate,
    };
}

function parsePositiveNumberList(raw: string, name: string): number[] {
    return raw.split(',').map((part) => {
        const value = Number(part.trim());
        if (!Number.isFinite(value) || value <= 0) {
            throw new TypeError(
                `Invalid --${name} "${raw}": every entry must be a positive number`,
            );
        }
        return value;
    });
}

function readCapacity(raw: string | undefined): null | number {
    return raw === undefined ? null : readPositiveInteger(raw, 'capacity');
}

function readRoundBudget(raw: string | undefined): Dollars | null {
    return raw === undefined
        ? null
        : dollars(readPositiveNumber(raw, 'round-budget'));
}
