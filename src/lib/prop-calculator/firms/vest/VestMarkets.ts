import {
    DailyLossLimitBreachEffect,
    type DailyLossLimitConfig,
    DailyLossLimitKind,
    type Dollars,
    dollars,
    FirmId,
    fraction,
    type Fraction0to1,
    type PlanInit,
    RetryKind,
    StaticDrawdown,
    TradingFirm,
    VestVariant,
} from '~/lib/prop-calculator/core';
import { planLabel } from '~/lib/prop-calculator/firms/shared';

const ACCOUNT_SIZE = 50_000;
const MAX_FUNDED_ACCOUNTS = 10;
const MIN_TRADING_DAYS = 0;

interface VestProduct {
    readonly dailyLossLimitPercent: Fraction0to1 | null;
    readonly drawdownPercent: Fraction0to1;
    readonly evalFee: Dollars;
    readonly profitTargetPercent: Fraction0to1;
    readonly traderShare: Fraction0to1;
}

const PRODUCTS: Record<VestVariant, VestProduct> = {
    [VestVariant.Dd6Dll3Target10Split95]: {
        dailyLossLimitPercent: fraction(0.03),
        drawdownPercent: fraction(0.06),
        evalFee: dollars(530),
        profitTargetPercent: fraction(0.1),
        traderShare: fraction(0.95),
    },
    [VestVariant.Dd8Dll3Target5Split95]: {
        dailyLossLimitPercent: fraction(0.03),
        drawdownPercent: fraction(0.08),
        evalFee: dollars(1140),
        profitTargetPercent: fraction(0.05),
        traderShare: fraction(0.95),
    },
    [VestVariant.Dd8Dll3Target10Split80]: {
        dailyLossLimitPercent: fraction(0.03),
        drawdownPercent: fraction(0.08),
        evalFee: dollars(560),
        profitTargetPercent: fraction(0.1),
        traderShare: fraction(0.8),
    },
    [VestVariant.Dd8Dll3Target10Split95]: {
        dailyLossLimitPercent: fraction(0.03),
        drawdownPercent: fraction(0.08),
        evalFee: dollars(710),
        profitTargetPercent: fraction(0.1),
        traderShare: fraction(0.95),
    },
    [VestVariant.Dd8Dll3Target15Split95]: {
        dailyLossLimitPercent: fraction(0.03),
        drawdownPercent: fraction(0.08),
        evalFee: dollars(570),
        profitTargetPercent: fraction(0.15),
        traderShare: fraction(0.95),
    },
    [VestVariant.Dd8Dll3Target20Split95]: {
        dailyLossLimitPercent: fraction(0.03),
        drawdownPercent: fraction(0.08),
        evalFee: dollars(440),
        profitTargetPercent: fraction(0.2),
        traderShare: fraction(0.95),
    },
    [VestVariant.Dd8NoDllTarget10Split95]: {
        dailyLossLimitPercent: null,
        drawdownPercent: fraction(0.08),
        evalFee: dollars(1570),
        profitTargetPercent: fraction(0.1),
        traderShare: fraction(0.95),
    },
};

export class VestMarkets extends TradingFirm {
    readonly displayName = 'Vest Markets';
    readonly id = FirmId.Vest;
    readonly notes = [
        "Modeled 2026-11-23 from Vest's own sources: the public price catalog the evaluation checkout loads (api-gateway.hz.vestmarkets.com/v3/payments/catalog, 772 evaluation and 5 instant products, each with its account size, step goal, max drawdown percent, max daily loss percent, profit split and price) and the docs pages Overview, Account Tiers, Loss Limits, Claiming Profit, Markets, Cross Margin & Leverage and Order Types (docs.vestmarkets.com/vest-capital/* and /trading/*). Full quotes and the catalog rows are in .claude/prop-firms/vest/README.md. Vest is a perpetual futures prop firm (USDC-margined, linear contracts; NQ-PERP moves 1 USDC per unit per point, so 20 units match one NQ). Only the $50K (Emerald) 1-Step evaluation is modeled, at seven of its 1-Step configurations: the 8% drawdown with a 3% daily loss limit at the 5%, 10%, 15% and 20% profit targets on the 95/5 split, the same 10% target on the 80/20 split, the 6% drawdown with a 3% daily limit at 10% and 95/5, and the 8% drawdown with no daily limit at 10% and 95/5. The docs pages still describe only the 25K-and-under tiers, a 6% drawdown and 80/90 splits; the catalog is the newer source and is used for every price and rule here. The 2-Step and Instant accounts are not modeled.",
        "Max drawdown is static: 'A fixed floor, set once when your account is created. It never moves. Profits don't raise it. Losses don't lower it further. Calculated as a percentage of your starting capital, not your current balance.' It is checked on equity including open P&L 'at any point, intraday or otherwise', and 'equality alone does not breach a limit'. Both phases use StaticDrawdown at the start minus the drawdown percent ($4,000 at 8%, $3,000 at 6%), which busts at equality, against Vest's wording. That is deliberate: the engine sizes a trade down to the room left (RungSizing.CapToCushion), so the last losing trade lands exactly on the floor, and under the strictly-below reading (StrictlyBelowStaticDrawdown) that account stays alive with $0 of room, can never place another trade and idles until the eval day cap or the funded horizon. Measured 2026-11-23 on dd8-dll3-t10-95 at 50% and 1:1, $1,333 risk, one trade a day, 20,000 trials: 56.9% of attempts timed out with 0.0% busting in the eval and 0.0% busting when funded, so no slot was ever freed. A real account on its floor cannot trade either (any loss breaches), so treating it as closed is the closer model. The engine marks equity at trade close only, so an open position excursing through the floor before its stop is not modeled; every trade's loss is its stop.",
        "Daily loss limit, where bought: 'Daily floor = reset balance x (1 - rate) + net non-trading transfers since reset', the reset balance being 'account balance plus reserved collateral, excluding unrealized PnL' at the 20:00 ET boundary, and a breach 'results in immediate, permanent account closure'. It is modeled as a flat $1,500 (3% of the $50,000 start) with DailyLossLimitBreachEffect.Terminate in both phases. That is exact at the start balance and slightly strict above it (the real floor is 3% of a larger reset balance, $1,650 at $55,000); in the funded phase every claim takes the balance back to the start, so the flat amount is close there. The engine busts a terminating plan when the day's P&L reaches the limit, while Vest says equality does not breach; the difference is one cent.",
        "Payouts: 'Claim as often as you like. There's no cap on frequency and no cap on the amount you can claim', credited in 24 hours, the split fixed at purchase and 'Applied flat at the point of every claim, with no further fees or deductions'. So there is no payout gate, no minimum, no cap and no floor movement on a claim (the max drawdown is static and a claim is a non-trading transfer, which only moves the daily floor, by the same amount the balance moves). The engine's default retained cushion of one full drawdown makes every payout claim exactly the profit above the starting balance, which is what Claim Profit moves. The traderShare is the plan's split (95% or 80%).",
        "No reset: a breach 'closes the account immediately and permanently. No warning, no grace period. You would need to purchase a new Funded Account to trade again', so every retry is a re-buy at the same evaluation fee (RetryKind.Rebuy). No activation fee and no subscription. No consistency rule, no minimum trading days and no time limit are stated. Account limits: 'Maximum 10 Live Funded Accounts per user, across both paths combined' and 'Maximum 100 Evaluation Phase accounts per user'; maxFundedAccounts is 10, and the 100-evaluation limit has no Plan field.",
        "Trading costs are not part of the plan: Vest charges no commission per contract but a fee on notional, 'Maker fees are always 0 bps (0%)', 'Index and commodity markets carry a flat taker fee of 0.0025% (0.25 bps)', 'A flat taker fee of 0.01% (1 bp) applies across all other markets'. Pass it to the CLI as --commission per round trip in dollars. On NQ-PERP near 27,100 a market-order round trip costs about 1.36 points per unit, about $121 on 89 units; with post-only limit entries and limit take-profits only the stop pays the taker fee, about $60 per losing trade, so about $30 per trade on average at a 50% win rate.",
        "Leverage and position size: the Cross Margin & Leverage page gives NQ-PERP 50x and BTC-PERP 25x on funded accounts ('Primary (direct) and Funded Account maximum leverage'), but every catalog product carries max_leverage 5.0000; the two Vest sources conflict and neither is enforced here. The contract specifications state 'No position or order size limits', so no contractLimits are set and --stop-points sizing is not meaningful for this firm; run it with dollar risk.",
        "Not modeled: the reported prop terms (third-party quotes only, the terms page could not be read) call every account simulated and payouts program compensation, and some reviews say the terms allow one program account against the docs' 10; the ban on opposite positions in the same market across accounts (irrelevant to a single-account simulation); funding payments between longs and shorts; the Friday 5:00 PM to Sunday 6:00 PM ET lock on index markets; temporary leverage limits around news; and whether evaluation accounts are charged the same trading fees as live ones (the docs say both paths use 'the same execution').",
    ];
    readonly plans = Object.values(VestVariant).map((variant) =>
        this.buildPlan(buildVestPlan(variant)),
    );
    readonly website = 'https://vestmarkets.com/';
}

function buildVestPlan(variant: VestVariant): PlanInit {
    const product = PRODUCTS[variant];
    const dailyLossLimit = dailyLossLimitOf(product);
    const breach =
        dailyLossLimit.kind === DailyLossLimitKind.None
            ? DailyLossLimitBreachEffect.Lockout
            : DailyLossLimitBreachEffect.Terminate;
    const drawdown = new StaticDrawdown({
        amount: dollars(ACCOUNT_SIZE * product.drawdownPercent),
    });
    return {
        accountSize: dollars(ACCOUNT_SIZE),
        consistency: null,
        drawdown,
        evalDailyLossLimit: dailyLossLimit,
        evalDailyLossLimitBreach: breach,
        evalMaxConsecutiveIdleDays: null,
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: product.evalFee,
            reset: product.evalFee,
            retry: RetryKind.Rebuy,
        },
        fundedDailyLossLimit: dailyLossLimit,
        fundedDailyLossLimitBreach: breach,
        fundedDrawdown: drawdown,
        id: {
            accountSize: ACCOUNT_SIZE,
            firm: FirmId.Vest,
            variant,
        },
        label: planLabel(ACCOUNT_SIZE, planSuffix(product)),
        maxFundedAccounts: MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: 0,
        minTradingDays: MIN_TRADING_DAYS,
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: product.traderShare },
        ],
        profitTarget: dollars(ACCOUNT_SIZE * product.profitTargetPercent),
    };
}

function dailyLossLimitOf(product: VestProduct): DailyLossLimitConfig {
    return product.dailyLossLimitPercent === null
        ? { kind: DailyLossLimitKind.None }
        : {
              amount: dollars(ACCOUNT_SIZE * product.dailyLossLimitPercent),
              kind: DailyLossLimitKind.Flat,
          };
}

function planSuffix(product: VestProduct): string {
    const dll =
        product.dailyLossLimitPercent === null
            ? 'no DLL'
            : `${Math.round(product.dailyLossLimitPercent * 100)}% DLL`;
    return `${Math.round(product.drawdownPercent * 100)}% DD, ${dll}, ${Math.round(product.profitTargetPercent * 100)}% target, ${Math.round(product.traderShare * 100)}% split`;
}
