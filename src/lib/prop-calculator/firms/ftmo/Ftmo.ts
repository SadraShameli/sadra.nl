import {
    ConsistencyRule,
    ConsistencyScope,
    DailyLossLimitBreachEffect,
    type DailyLossLimitConfig,
    DailyLossLimitKind,
    dollars,
    EodTrailingDrawdown,
    FirmId,
    fraction,
    FtmoVariant,
    PayoutDayGateBasis,
    PayoutFloorEffect,
    type PlanInit,
    PRAGUE_MIDNIGHT_RESET,
    RetryKind,
    StaticDrawdown,
    TradingFirm,
} from '~/lib/prop-calculator/core';
import { planLabel } from '~/lib/prop-calculator/firms/shared';

const ACCOUNT_SIZES = [50_000, 100_000] as const;
const CENTS_PER_DOLLAR = 100;
const DOLLARS_PER_EURO = 1.0678;
const EURO_RATE_DATE = '2026-12-23';
const DRAWDOWN_SHARE = 0.1;
const MAX_TOTAL_CAPITAL = 400_000;
const MIN_PAYOUT = dollars(20);
const PAYOUT_INTERVAL_CALENDAR_DAYS = 14;
const TWO_STEP_MIN_TRADING_DAYS = 4;

type FtmoAccountSize = (typeof ACCOUNT_SIZES)[number];

const EURO_FEES: Readonly<
    Record<FtmoVariant, Readonly<Record<FtmoAccountSize, number>>>
> = {
    [FtmoVariant.OneStep]: { 50_000: 319, 100_000: 499 },
    [FtmoVariant.TwoStep]: { 50_000: 345, 100_000: 540 },
};

export class Ftmo extends TradingFirm {
    readonly displayName = 'FTMO';
    readonly id = FirmId.Ftmo;
    readonly notes = [
        'Read on 2026-12-23 from ftmo.com (objectives, comparison table, FAQ on payouts, refund, number of accounts and account specifications); sources in .claude/prop-firms/ftmo/README.md. Only the 50k and 100k accounts of the 2-Step and the 1-Step are modeled. The Instant account and the Swing type are not.',
        `Fees are list prices in euro (2-Step 345 and 540, 1-Step 319 and 499), turned into dollars at ${DOLLARS_PER_EURO}, the ECB reference rate of ${EURO_RATE_DATE}. The lower offers for a first 100k account are left out. The firm sells no reset, so a lost evaluation is bought again in full.`,
        '2-Step: the second phase starts on a fresh balance with a 5% target and again at least 4 trading days; losing it means buying the first phase again. The loss limit is 10% of the start and does not move. The daily limit is 5% of the start below the balance at midnight in Prague, open losses counted, and ends the account. The fee comes back with the first payout, so a refused first payout also costs the refund. The split is 80%; the 90% of the scaling plan is not modeled.',
        '1-Step: the loss limit is 10% below the highest balance at midnight in Prague and never locks. After a payout the account starts anew, so the limit does too. The daily limit is 3%. The best day may be at most half of the total profit, in the evaluation and for a payout. The split is 90% and no fee comes back.',
        'Payouts: from the 14th calendar day after the first trade, modeled as 10 weekdays. After a payout the count starts again at the first trade that follows it, because the page counts from the first trade on the account and a payout opens a new one.',
        'The firm limits the capital of all accounts of one trader to $400,000, evaluations included as its page words it.',
        'A funded standard account must be flat before a market break of more than 2 hours and may not fill an order within 2 minutes of listed news. The model does not check either: the trade file has to keep to it.',
        'The daily limit is measured from the balance at midnight. An open position carried over midnight counts with its worst result since entry on every day it is held, because a trade file has no order inside a trade; this errs towards losing the account.',
    ];
    readonly plans = Object.values(FtmoVariant).flatMap((variant) =>
        ACCOUNT_SIZES.map((accountSize) =>
            this.buildPlan(buildFtmoPlan(variant, accountSize)),
        ),
    );
    readonly website = 'https://ftmo.com/en/';
}

function buildFtmoPlan(
    variant: FtmoVariant,
    accountSize: FtmoAccountSize,
): PlanInit {
    const fee = dollars(
        Math.round(
            EURO_FEES[variant][accountSize] *
                DOLLARS_PER_EURO *
                CENTS_PER_DOLLAR,
        ) / CENTS_PER_DOLLAR,
    );
    const none = dollars(0);
    const common = {
        accountSize: dollars(accountSize),
        evalDailyLossLimitBreach: DailyLossLimitBreachEffect.Terminate,
        fees: {
            activation: none,
            monthlySubscription: none,
            oneTimeEval: fee,
            reset: fee,
            retry: RetryKind.Rebuy,
        },
        fundedDailyLossLimitBreach: DailyLossLimitBreachEffect.Terminate,
        holdsOvernight: true,
        id: { accountSize, firm: FirmId.Ftmo, variant },
        isSizedInContracts: false,
        maxFundedAccounts: MAX_TOTAL_CAPITAL / accountSize,
        minDaysAfterPassForPayout: PAYOUT_INTERVAL_CALENDAR_DAYS,
        minPayoutRequest: MIN_PAYOUT,
        payoutDayGateBasis:
            PayoutDayGateBasis.CalendarDaysSinceFirstTradeOfCycle,
        profitTarget: dollars(accountSize * 0.1),
        sessionReset: PRAGUE_MIDNIGHT_RESET,
    } as const;
    const drawdown = dollars(accountSize * DRAWDOWN_SHARE);
    switch (variant) {
        case FtmoVariant.OneStep: {
            const dailyLossLimit = dailyLossLimitOf(accountSize, 0.03);
            return {
                ...common,
                consistency: new ConsistencyRule(
                    ConsistencyScope.Both,
                    fraction(0.5),
                ),
                drawdown: new EodTrailingDrawdown({ amount: drawdown }),
                evalDailyLossLimit: dailyLossLimit,
                fundedDailyLossLimit: dailyLossLimit,
                label: planLabel(accountSize, 'FTMO 1-Step'),
                minTradingDays: 0,
                payoutFloorEffect: PayoutFloorEffect.RestartTrail,
                payoutTiers: [
                    { thresholdProfit: none, traderShare: fraction(0.9) },
                ],
            };
        }
        case FtmoVariant.TwoStep: {
            const dailyLossLimit = dailyLossLimitOf(accountSize, 0.05);
            return {
                ...common,
                consistency: null,
                drawdown: new StaticDrawdown({ amount: drawdown }),
                evalDailyLossLimit: dailyLossLimit,
                feeRefundWithFirstPayout: fee,
                fundedDailyLossLimit: dailyLossLimit,
                label: planLabel(accountSize, 'FTMO 2-Step'),
                laterEvalTargets: [dollars(accountSize * 0.05)],
                minTradingDays: TWO_STEP_MIN_TRADING_DAYS,
                payoutTiers: [
                    { thresholdProfit: none, traderShare: fraction(0.8) },
                ],
            };
        }
    }
}

function dailyLossLimitOf(
    accountSize: FtmoAccountSize,
    share: number,
): DailyLossLimitConfig {
    return {
        amount: dollars(accountSize * share),
        kind: DailyLossLimitKind.Flat,
    };
}
