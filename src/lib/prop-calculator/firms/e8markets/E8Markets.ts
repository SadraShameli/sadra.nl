import {
    DailyLossLimitBreachEffect,
    type DailyLossLimitConfig,
    DailyLossLimitKind,
    dollars,
    E8MarketsVariant,
    FirmId,
    fraction,
    type PlanInit,
    RetryKind,
    sessionDaysForCalendarDays,
    StaticDrawdown,
    TradingFirm,
} from '~/lib/prop-calculator/core';
import { planLabel } from '~/lib/prop-calculator/firms/shared';

const ACCOUNT_SIZES = [25_000, 50_000] as const;
const DAILY_LOSS_SHARE = 0.02;
const DRAWDOWN_SHARE = 0.04;
const INACTIVITY_CALENDAR_DAYS = 60;
const MAX_FUNDED_CAPITAL = 100_000;
const MIN_PAYOUT = dollars(100);
const TARGET_SHARE = 0.08;

type E8AccountSize = (typeof ACCOUNT_SIZES)[number];

const FEES: Readonly<
    Record<E8MarketsVariant, Readonly<Record<E8AccountSize, number>>>
> = {
    [E8MarketsVariant.Classic]: { 25_000: 319, 50_000: 629 },
    [E8MarketsVariant.ClassicDll]: { 25_000: 229, 50_000: 449 },
};

export class E8Markets extends TradingFirm {
    readonly displayName = 'E8 Markets';
    readonly id = FirmId.E8Markets;
    readonly notes = [
        "Read on 2026-12-23 from help.e8markets.com (E8 Classic v2, product overview, number of accounts, payouts); sources in .claude/prop-firms/e8markets/README.md. Only the 25k and 50k Classic accounts are modeled, with the 2% daily limit (classic-dll) and without (classic). E8 One, E8 Pro and the firm's futures plans are not part of this firm entry.",
        'Classic: target 8%, loss limit 4% of the start that does not move, no consistency rule, no minimum of days. The modeled split is the 80% one; 90% can be bought at checkout. No fee comes back and the firm sells no reset, so a lost evaluation is bought again in full. The code E8 always gives a discount of unknown size, which is left out.',
        'The daily limit ends the account. The firm measures it from the higher of balance and equity at the start of the day; the model takes the balance, because a trade file does not say what an open trade was worth at that hour. The hour is not written either: 17:00 in New York is used, the day change of an MT5 server.',
        'Payouts: any day, from $100, without a cap. The modeled payout takes all profit.',
        'Funded Classic accounts may add up to $100,000 for one household. Evaluations are not limited.',
        'An account closes after 60 days without a trade, modeled as 43 weekdays.',
        'Only 40% of the profit made around listed news counts on a funded account. The model does not check it: the trade file has to carry it.',
    ];
    readonly plans = Object.values(E8MarketsVariant).flatMap((variant) =>
        ACCOUNT_SIZES.map((accountSize) =>
            this.buildPlan(buildClassicPlan(variant, accountSize)),
        ),
    );
    readonly website = 'https://e8markets.com/';
}

function buildClassicPlan(
    variant: E8MarketsVariant,
    accountSize: E8AccountSize,
): PlanInit {
    const fee = dollars(FEES[variant][accountSize]);
    const none = dollars(0);
    const dailyLossLimit = dailyLossLimitOf(variant, accountSize);
    const breach =
        dailyLossLimit.kind === DailyLossLimitKind.None
            ? DailyLossLimitBreachEffect.Lockout
            : DailyLossLimitBreachEffect.Terminate;
    return {
        accountSize: dollars(accountSize),
        consistency: null,
        drawdown: new StaticDrawdown({
            amount: dollars(accountSize * DRAWDOWN_SHARE),
        }),
        evalDailyLossLimit: dailyLossLimit,
        evalDailyLossLimitBreach: breach,
        fees: {
            activation: none,
            monthlySubscription: none,
            oneTimeEval: fee,
            reset: fee,
            retry: RetryKind.Rebuy,
        },
        fundedDailyLossLimit: dailyLossLimit,
        fundedDailyLossLimitBreach: breach,
        holdsOvernight: true,
        id: { accountSize, firm: FirmId.E8Markets, variant },
        isSizedInContracts: false,
        label: planLabel(accountSize, labelOf(variant)),
        maxConsecutiveIdleDays: sessionDaysForCalendarDays(
            INACTIVITY_CALENDAR_DAYS,
        ),
        maxFundedAccounts: MAX_FUNDED_CAPITAL / accountSize,
        minDaysAfterPassForPayout: 0,
        minPayoutRequest: MIN_PAYOUT,
        minTradingDays: 0,
        payoutTiers: [{ thresholdProfit: none, traderShare: fraction(0.8) }],
        profitTarget: dollars(accountSize * TARGET_SHARE),
    };
}

function dailyLossLimitOf(
    variant: E8MarketsVariant,
    accountSize: E8AccountSize,
): DailyLossLimitConfig {
    switch (variant) {
        case E8MarketsVariant.Classic: {
            return { kind: DailyLossLimitKind.None };
        }
        case E8MarketsVariant.ClassicDll: {
            return {
                amount: dollars(accountSize * DAILY_LOSS_SHARE),
                kind: DailyLossLimitKind.Flat,
            };
        }
    }
}

function labelOf(variant: E8MarketsVariant): string {
    switch (variant) {
        case E8MarketsVariant.Classic: {
            return 'E8 Classic (no DLL)';
        }
        case E8MarketsVariant.ClassicDll: {
            return 'E8 Classic (2% DLL)';
        }
    }
}
