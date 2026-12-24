import {
    ConsistencyRule,
    ConsistencyScope,
    type ContractLimitConfig,
    ContractLimitKind,
    type ContractLimits,
    contracts,
    DailyLossLimitBreachEffect,
    type DailyLossLimitConfig,
    DailyLossLimitKind,
    type Dollars,
    dollars,
    EodTrailingDrawdown,
    FirmId,
    fraction,
    type Fraction0to1,
    FtmoFuturesVariant,
    type PlanId,
    type PlanInit,
    profitShareMultiplier,
    TierBasis,
    TradingFirm,
} from '~/lib/prop-calculator/core';
import { lockThresholdAt, planLabel } from '~/lib/prop-calculator/firms/shared';

const MIN_TRADING_DAYS = 0;
const MAX_FUNDED_ACCOUNTS = 3;
const TRADER_SHARE = fraction(0.9);
const MIN_PAYOUT_REQUEST = dollars(20);
const MIN_NEW_PROFIT_SHARE_OF_REQUEST = profitShareMultiplier(2);
const SIM_FUNDED_INACTIVITY_CLOSURE_DAYS = 30;
const RETAINED_PAYOUT_CUSHION = dollars(2000);
const MICROS_PER_MINI = 10;

type FtmoFuturesAccountSize = Extract<
    PlanId,
    { firm: FirmId.FtmoFutures }
>['accountSize'];

interface FtmoFuturesProduct {
    readonly dailyLossLimitBreach: DailyLossLimitBreachEffect;
    readonly hasEvalDailyLossLimit: boolean;
    readonly label: string;
    readonly maxBestDayShare: Fraction0to1;
    readonly qualifyingDaysPerCycle: number;
    readonly sizes: Record<FtmoFuturesAccountSize, FtmoFuturesProductSize>;
    readonly withdrawableProfitShare: Fraction0to1;
}

interface FtmoFuturesProductSize {
    readonly dailyLossLimit: Dollars;
    readonly maxDrawdown: Dollars;
    readonly minQualifyingDayProfit: Dollars;
    readonly monthlySubscription: Dollars;
    readonly payoutRequestCap: Dollars;
    readonly reset: Dollars;
}

interface FtmoFuturesSize {
    readonly evalMinis: number;
    readonly fundedMinisFromProfit: readonly (readonly [
        profit: number,
        minis: number,
    ])[];
    readonly profitTarget: Dollars;
}

const ACCOUNT_SIZES = [50_000, 100_000, 150_000] as const;

const SIZES: Record<FtmoFuturesAccountSize, FtmoFuturesSize> = {
    50_000: {
        evalMinis: 5,
        fundedMinisFromProfit: [
            [0, 2],
            [1000, 3],
            [2000, 5],
        ],
        profitTarget: dollars(3000),
    },
    100_000: {
        evalMinis: 10,
        fundedMinisFromProfit: [
            [0, 4],
            [1000, 5],
            [2000, 8],
            [3000, 10],
        ],
        profitTarget: dollars(6000),
    },
    150_000: {
        evalMinis: 15,
        fundedMinisFromProfit: [
            [0, 6],
            [1000, 8],
            [2000, 10],
            [3000, 12],
            [4500, 15],
        ],
        profitTarget: dollars(9000),
    },
};

const PRODUCTS: Record<FtmoFuturesVariant, FtmoFuturesProduct> = {
    [FtmoFuturesVariant.Growth]: {
        dailyLossLimitBreach: DailyLossLimitBreachEffect.Lockout,
        hasEvalDailyLossLimit: false,
        label: 'Growth',
        maxBestDayShare: fraction(0.4),
        qualifyingDaysPerCycle: 4,
        sizes: {
            50_000: {
                dailyLossLimit: dollars(1000),
                maxDrawdown: dollars(2000),
                minQualifyingDayProfit: dollars(150),
                monthlySubscription: dollars(119),
                payoutRequestCap: dollars(2500),
                reset: dollars(109),
            },
            100_000: {
                dailyLossLimit: dollars(2000),
                maxDrawdown: dollars(3000),
                minQualifyingDayProfit: dollars(300),
                monthlySubscription: dollars(169),
                payoutRequestCap: dollars(3000),
                reset: dollars(159),
            },
            150_000: {
                dailyLossLimit: dollars(3000),
                maxDrawdown: dollars(4500),
                minQualifyingDayProfit: dollars(450),
                monthlySubscription: dollars(229),
                payoutRequestCap: dollars(4000),
                reset: dollars(219),
            },
        },
        withdrawableProfitShare: fraction(0.5),
    },
    [FtmoFuturesVariant.Pro]: {
        dailyLossLimitBreach: DailyLossLimitBreachEffect.Terminate,
        hasEvalDailyLossLimit: true,
        label: 'Pro',
        maxBestDayShare: fraction(0.5),
        qualifyingDaysPerCycle: 5,
        sizes: {
            50_000: {
                dailyLossLimit: dollars(1000),
                maxDrawdown: dollars(3000),
                minQualifyingDayProfit: dollars(200),
                monthlySubscription: dollars(139),
                payoutRequestCap: dollars(5000),
                reset: dollars(129),
            },
            100_000: {
                dailyLossLimit: dollars(1500),
                maxDrawdown: dollars(4500),
                minQualifyingDayProfit: dollars(300),
                monthlySubscription: dollars(199),
                payoutRequestCap: dollars(6000),
                reset: dollars(189),
            },
            150_000: {
                dailyLossLimit: dollars(2000),
                maxDrawdown: dollars(6000),
                minQualifyingDayProfit: dollars(500),
                monthlySubscription: dollars(269),
                payoutRequestCap: dollars(8000),
                reset: dollars(259),
            },
        },
        withdrawableProfitShare: fraction(1),
    },
};

export class FtmoFutures extends TradingFirm {
    readonly displayName = 'FTMO Futures';
    readonly id = FirmId.FtmoFutures;
    readonly notes = [
        "Modeled 2026-09-21 from FTMO's own Futures Trading Objectives & Rules page (ftmo.com/en/futures/trading-objectives-and-rules, Growth and Pro at 50K; user-pasted and verified identical to a live fetch the same day, HTML article:modified_time 2026-09-14), cross-checked against the Comparison Table, How It Works, the Forbidden Trading Practices page, the firm-wide Futures FAQ, and the FTMO Futures Evaluation Terms and Conditions (Global) v5 dated 31 August 2026. Full doc tree with every quote: .claude/prop-firms/ftmo-futures/. The $100K and $150K sizes were added from the 2026-12-23 read of the same page.",
        "Read again 2026-12-23 (ftmo.com/en/futures/trading-objectives-and-rules): the Consistency Rule now applies to the Sim-Funded Account too, 40% on Growth and 50% on Pro of the profit since the last payout ('must not represent more than 40% of your total profit since your last payout', 'Exceeding the limit is not a rule breach', 'After each payout the calculation starts again'), so consistency has scope Both with the default cycle basis. This replaces the September reading quoted below that no Consistency Rule existed on the Sim-Funded Account. OPEN, and modeled on the strict side: the rules page no longer lists Qualifying Days and the front page says 'No Qualifying Days', while the front page's pricing data still carries 4 days at $150, $300 and $450 (Growth) and 5 days at $200, $300 and $500 (Pro) for $50K, $100K and $150K beside a flag no_payout_eligibility set to true. The day gate is kept until FTMO confirms it is gone, so modeled payouts may come later than real ones.",
        "The Evaluation is a recurring monthly subscription with no activation fee and no one-time purchase ($119/month Growth, $139/month Pro), so fees.monthlySubscription carries the whole eval cost and oneTimeEval/activation are $0. A breached Evaluation is replaced free on the next billing date ('you will receive a new account on the Trading Platform on the next billing date'), or sooner for the Reset Fee ($109 Growth, $129 Pro; the rules page: 'sooner, without purchasing a new account or waiting for the next billing period'; 'You may pay the Reset Fee any number of times', T&C cl. 5.13; 'applying a Reset does not alter your monthly billing cycle'). The engine's eval retry loop (evalPhase.ts's runEvalWithRetries) charges plan.retryFee on every failed Evaluation attempt except the terminal one, a bust or a timeout alike (T29), and FeeSchedule.ts's retryPath picks the cheaper of the Reset Fee and a re-buy (one discounted monthly subscription, since oneTimeEval is $0): at list prices that is always the reset ($109 vs $119 Growth, $129 vs $139 Pro), so an N-attempt run pays N-1 resets and models the impatient trader who always resets rather than waiting for the free replacement, but a --monthly-discount above about 8.4% (Growth) or 7.2% (Pro) makes every retry a re-buy whose billing restarts per attempt (T10). FTMO sets no Evaluation time limit, so the only timeout here is the modeled --eval-days horizon, and on the reset path a reset keeps the same monthly subscription running across attempts, matching 'applying a Reset does not alter your monthly billing cycle'. The comparison is not one-directional, though, because the free replacement is not free of time ('you will receive a new account on the Trading Platform on the next billing date'): the waiting trader forfeits the rest of the current month and pays the next one, days this model never adds, since trial.ts counts only simulated trading days.",
        "Maximum Drawdown is End-of-Day Trailing at both stages: the limit is 'the highest account balance recorded at the close of any preceding trading day (or the Initial Simulated Capital if higher)' minus the Maximum Drawdown Amount ($2,000 Growth, $3,000 Pro), 'can only increase, never decrease', and 'Once the Maximum Drawdown Limit reaches the Initial Simulated Capital, it locks permanently at that figure' in the Evaluation and 'for the remaining life of the account' on the Sim-Funded Account. Modeled as one EodTrailingDrawdown shared by both phases (fundedDrawdown falls back to drawdown) with lock.atProfit equal to the drawdown amount and lockedThreshold at +$0, because the limit reaches the Initial Simulated Capital exactly when an EOD close sits the full drawdown amount above it. The page's own examples confirm this: Growth locks at $50,000 after a $52,500 close ($52,500 - $2,000 = $50,500 exceeds the Initial Simulated Capital), Pro after $54,000.",
        "Daily Loss Limit differs by product and is the main Growth-vs-Pro split, in both amount and consequence. Growth has none in the Evaluation and a soft $1,000 limit on the Sim-Funded Account ('all open positions are automatically closed and trading is suspended for the remainder of that trading day. The account is not terminated'); Pro applies a hard $1,000 limit in both phases ('If the limit is breached, the Evaluation is unsuccessful' / 'the account is immediately and permanently terminated'). Both are 'the account balance at the start of that trading day' minus $1,000, i.e. a flat todayPnL floor, so both are DailyLossLimitKind.Flat. The consequence is modeled separately from the amount, via this session's new DailyLossLimitBreachEffect on PlanInit: Pro sets Terminate on both phases and Plan.isBust now reports a terminating plan as dead the moment isDayLockedOut is true, while Growth stays on the engine-wide Lockout default, which is exactly FTMO's own soft-violation wording. Every other firm in this repo keeps Lockout, so none of their modeled behaviour moved. Per-trade risk is capped at the limit less the day's P&L so far and one round-trip commission (Plan.affordableRisk through DayPolicy.resolveAffordableRisk, fixed under N-56), so a full-loss day closes exactly on the $1,000 limit, and on Pro that close is itself the terminating breach because Plan.isDayLockedOut compares todayPnL with -limit allowing a float-drift tolerance of a millionth of a cent (units.ts isAtOrBelowWithinCentTolerance, N-69), so a capped loser that floating point leaves a hair above the limit, such as -999.9999999999999, still counts as reaching it; the compare does not round to whole cents, so a day even a thousandth of a cent short of the limit stays open. Two gaps remain and must not be read as fixed. (1) FTMO's limit is on equity including open-position P&L, while this engine marks to market only at trade close for an EodTrailingDrawdown plan (day.ts builds an intraday path only for IntradayTrailingDrawdown), so the real mechanism that kills hard-limit accounts, an open position excursing through the limit before the stop, is invisible here. (2) Because the engine sizes the last trade of a losing day down to the remaining headroom net of its commission (under the default RungSizing.CapToCushion), a Pro account hits the limit, and so busts, only when the day's losses and commissions reach the full $1,000, which on an all-losing day happens once the configured risk plus one round-trip commission per trade sums to $1,000 or more (unless the room left before a trade is less than one commission plus one cent, in which case that trade is skipped): that cliff is real economics rather than an artifact, since a daily plan that exceeds a hard daily limit genuinely is fatal, but it does mean Pro's modeled bust rate is a property of the user's own ladder as much as of FTMO's rule. Sizing below the limit leaves Pro strictly easier than Growth on the drawdown ($3,000 vs $2,000) and consistency (50% vs 40%) axes, which is the genuine trade-off the two products offer.",

        "As read in September 2026 (superseded for the Sim-Funded Account by the 2026-12-23 note above), the Consistency Rule applied to the Evaluation only (40% Growth, 50% Pro: the Best Day may not exceed that share of total closed profit) and 'is not treated as a rule breach. However, you must continue trading to accumulate additional profit'. That is exactly Plan.isPassed's default ConsistencyViolationEffect.Fail semantics (not passed yet, keep trading), so no DoubleTarget effect is needed. The page then said 'There is no Profit Target or Consistency Rule on the Sim-Funded Account'. minTradingDays is 0 ('No Min Trading Days', Comparison Table); the FAQ's '3 trading days for Growth Evaluation' / '2 trading days for Pro Evaluation' are the fastest passes the consistency math allows, which the rule already produces on its own, not a separate day-count gate.",
        "Max Contracts: 5 minis/standard or 50 micros in the Evaluation ('Ten Micro contracts count as one Standard / Mini contract'), identical for Growth and Pro at 50K. The Sim-Funded Scaling Plan starts at 2 minis / 20 micros and steps on end-of-day Profit above the Initial Simulated Capital: 3/30 from $1,000 and 5/50 from $2,000 (the $3,000-$4,499 and $4,500+ rungs also say 5/50, so the ceiling is reached at $2,000). 'Starting from the next trading day, your Max Contracts limit automatically increases', and drops back the next trading day after an EOD retreat, hence tierBasis: TierBasis.SessionOpenProfit on both tiered configs (the same flag TopStep's Scaling Plan uses). ContractLimitTier.minBalance is compared against account profit at session start by PositionSizing.contractLimitAt (through maxContractsAt and the full TierProfitContext), so these tiers are keyed on profit, matching the page's 'Profit above the Initial Simulated Capital' ranges.",
        "Payouts are gated by Payout Eligibility, a per-cycle Qualifying Days count with a per-day closed-P&L floor: Growth '4 days @ $150+', Pro '5 days @ $200+', 'reviewed at the end of the trading day', with the page's own example counting a $120 day as not qualifying and requiring 'all 4 days within a payout cycle'. Modeled as minDaysAfterPassForPayout (4/5) plus minQualifyingDayProfit ($150/$200); FundedCycleTracker measures qualifying days since the last payout and falls back to minDaysAfterPassForPayout for later cycles when minDaysAfterPassForPayoutPerCycle is unset, which is the per-cycle reset the rule describes. The Comparison Table / How It Works cadence ('Every 4 days' Growth, 'Every 5 days' Pro) is modeled only through this gate; no source equates the two wordings, and this engine assumes the gate is the binding constraint because 4/5 Qualifying Days already require at least that many trading days. No separate cadence field is set.",
        "Three stacked payout-size rules, all stated per product on the rules page: (1) Withdrawable Amount, 'up to 50% of your Profit above the Initial Simulated Capital' on Growth and 'up to 100%' on Pro, is payoutBalanceShareCap (0.5 / 1.0), a fraction of total account profit; Pro's is set to 1.0 explicitly rather than left null because FundedCycleTracker's cushionRoom (balance minus threshold minus cushion) exceeds account profit before the drawdown locks, and the 100% is a cap on profit, not on balance. (2) Payout Cap, '$2,500 per request' Growth / '$5,000 per request' Pro, is payoutRequestCap. (3) Min New Profit for Request, 'at least 50% of the requested amount must represent new profit generated during the current payout cycle', is payoutProfitShare = 2x cycle profit, the same mechanism Tradeify Select Daily uses for its 2x-fresh-profit rule; the page's own example (kept $2,000 + new $400 = max request $800) reproduces exactly. Payout Ratio 90/10 is a single payoutTiers rung at 90% and minPayoutRequest is the stated $20 minimum. The Growth page contradicts itself on which of (1) and (2) binds: its Withdrawable Amount example gives '$4,000 of profit -> up to $2,000' while its Payout Cap example gives '$4,000 of profit -> up to $2,500'. The engine applies both and takes the lower, following the page's own 'the final amount of your payout is further influenced by the payout cap and payout ratio', so a Growth trader at $4,000 of profit is modeled at $2,000, not $2,500, and the $2,500 cap only binds from $5,000 of profit upward. Pro's own $8,000 -> $5,000 example is internally consistent.",
        "No dollar buffer is stated for the Sim-Funded Account (both growth.md and pro.md flag Buffer Requirement as not stated and warn against deriving one from the Qualifying Days gate), so nothing here is an FTMO figure. minRetainedCushionOverride is nevertheless set to $2,000 on both products, at the user's own instruction, as a payout-discipline default: a simulated payout always leaves $2,000 above the drawdown floor. Two reasons it is not $0. First, FTMO's own FAQ warns to 'prevent violating the Maximum Drawdown on a Pro Sim-Funded Account by requesting a full withdrawal', because once the limit has locked at the Initial Simulated Capital a 100% withdrawal leaves the balance exactly on the limit, which the rules page defines as a violation ('cannot hit at any point'). FTMO states no arithmetic or timing for a payout-triggered breach, so that outcome is this engine's deduction from three quoted rules (the limit locks at the Initial Simulated Capital, equity cannot hit it, and 100% of profit is withdrawable) rather than a stated mechanic: with DrawdownStrategy.isBreached being balance <= threshold, a cushion-free full withdrawal after the lock busts the account on the next simulated day. Measured at $0 cushion, a default Pro Sim-Funded run busted ~99.9% of the time against Growth's ~47%, because Growth's 50% Withdrawable Amount always leaves half the profit above the floor while Pro's 100% does not. Second, $2,000 is what the engine-wide default would already have given Growth (its own drawdown amount), so this override only really moves Pro, from $3,000 down to $2,000. The cost of the choice, stated plainly: it delays the first modeled payout until profit clears $2,000, which suppresses the small early payouts FTMO's own 4-or-5-Qualifying-Days gate would allow (Growth is eligible at $600 of profit), so modeled payout counts are conservative. It is a floor rather than a default: Plan.resolveRetainedCushion clamps any smaller --retain-cushion up to it, so a run can raise the retained cushion but never lower it below $2,000. fullWithdrawalHardBreach is deliberately not set, since before the lock the limit sits below the Initial Simulated Capital and a full withdrawal is not a violation under FTMO's stated mechanics.",
        "Inactivity: the Forbidden Trading Practices page states 'Sim-Funded Accounts require ongoing trading activity' and then, as its own sentence, 'Accounts on which no trading activity has been recorded for 30 consecutive calendar days will be closed', so maxConsecutiveIdleDays is 30 for the funded phase; the engine counts simulated days, not calendar days, so this is the same approximation TopStep's 30-day rule already uses. No Evaluation-phase inactivity rule is stated anywhere in the cited sources, so evalMaxConsecutiveIdleDays is null (no rule modeled), following TakeProfitTrader's precedent for an unstated eval rule; this is not a confirmation that none exists. day.ts's idle-day generation is independent of that flag (isIdleToday no longer requires maxConsecutiveIdleDays !== null, fixed 2026-09-21 for every firm whose eval has no closure rule, not only FTMO), so a caller-supplied idleDayProbability still produces real idle days here even though none of them can ever close the account: an idle day simply elapses with no trade, elapsedDays still advances, and the 30-day funded-phase rule remains the only closure this plan ever enforces. This is what lets a trader who models sitting out some days be billed the extra subscription months that costs, instead of being silently forced to trade every simulated day.",
        "Not modeled, because no source states it: any lifetime payout cap (maxLifetimePayouts and maxLifetimePayoutDollars are left unset, which is not an assertion that none exists), and a payout method fee (payoutMethodFee $0; the FAQ's 'Available payout methods are: Wise, Revolut bank wire, and instant withdrawal via Visa Direct and Mastercard Send (Mastercard Send is not available for US clients)' states no fee for any of them). 'You may hold a maximum of 3 concurrent Sim-Funded Accounts at any one time, across all account sizes and product types' is maxFundedAccounts 3 on both plans; the engine's per-plan cap cannot express that the 3 are shared between Growth and Pro. Evaluations are unlimited and have no time limit, so maxEvalTradingDays is unset.",
        "Passing the Evaluation is modeled as becoming a Sim-Funded Account the same day with certainty, but the Evaluation T&C v5 (dated 31 August 2026) do not promise that: cl. 5.10 'Once we evaluate the Evaluation as successful, we will recommend you as a candidate for the Sim-Funded Trader Programme. This does not guarantee your acceptance into the Sim-Funded Trader Programme.', and cl. 6.2 'The offer may be time-limited. Successfully completing the Evaluation does not guarantee your acceptance into the FTMO Futures Sim-Funded Trader Programme.' FTMO publishes no rejection rate, offer window or acceptance criteria and no Plan field carries one, so the engine assumes acceptance with probability 1 and no wait (cl. 6.5 also queues an offer behind the Sim-Funded account limit), which makes cost per funded account, payouts and ROI optimistic by an unknown amount.",
        "No live-account model: the FTMO Futures Live Funded Account is invitation-only at FTMO Trading's sole discretion ('Not automatic: the Live Funded Account is offered by invitation only, after FTMO validates your Sim-Funded trading'), and no source states its size, drawdown, daily loss limit, one-time buffer amount or market data fee amount (How It Works does state that a fee applies: 'A market data fee applies for access to live market data - we cover one exchange for you'), so there is no LivePlan builder and FirmId.FtmoFutures is absent from LIVE_PLAN_BUILDERS, like E8 Futures. The account model terminates at the Sim-Funded, payout-eligible stage.",
    ];
    readonly plans = ACCOUNT_SIZES.flatMap((accountSize) =>
        Object.values(FtmoFuturesVariant).map((variant) =>
            this.buildPlan(buildFtmoFuturesPlan(variant, accountSize)),
        ),
    );
    readonly website = 'https://ftmo.com/en/futures/';
}

function buildFtmoFuturesPlan(
    variant: FtmoFuturesVariant,
    accountSize: FtmoFuturesAccountSize,
): PlanInit {
    const product = PRODUCTS[variant];
    const productSize = product.sizes[accountSize];
    const size = SIZES[accountSize];
    const dailyLossLimit: DailyLossLimitConfig = {
        amount: productSize.dailyLossLimit,
        kind: DailyLossLimitKind.Flat,
    };
    return {
        accountSize: dollars(accountSize),
        consistency: new ConsistencyRule(
            ConsistencyScope.Both,
            product.maxBestDayShare,
        ),
        contractLimits: contractLimitsOf(size),
        drawdown: new EodTrailingDrawdown({
            amount: productSize.maxDrawdown,
            lock: {
                atProfit: productSize.maxDrawdown,
                lockedThreshold: lockThresholdAt(0),
            },
        }),
        evalDailyLossLimit: product.hasEvalDailyLossLimit
            ? dailyLossLimit
            : { kind: DailyLossLimitKind.None },
        evalDailyLossLimitBreach: product.hasEvalDailyLossLimit
            ? product.dailyLossLimitBreach
            : DailyLossLimitBreachEffect.Lockout,
        evalMaxConsecutiveIdleDays: null,
        fees: {
            activation: dollars(0),
            monthlySubscription: productSize.monthlySubscription,
            oneTimeEval: dollars(0),
            reset: productSize.reset,
        },
        fundedDailyLossLimit: dailyLossLimit,
        fundedDailyLossLimitBreach: product.dailyLossLimitBreach,
        id: { accountSize, firm: FirmId.FtmoFutures, variant },
        label: planLabel(accountSize, product.label),
        maxConsecutiveIdleDays: SIM_FUNDED_INACTIVITY_CLOSURE_DAYS,
        maxFundedAccounts: MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: product.qualifyingDaysPerCycle,
        minPayoutRequest: MIN_PAYOUT_REQUEST,
        minQualifyingDayProfit: productSize.minQualifyingDayProfit,
        minRetainedCushionOverride: RETAINED_PAYOUT_CUSHION,
        minTradingDays: MIN_TRADING_DAYS,
        payoutBalanceShareCap: product.withdrawableProfitShare,
        payoutProfitShare: MIN_NEW_PROFIT_SHARE_OF_REQUEST,
        payoutRequestCap: productSize.payoutRequestCap,
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: TRADER_SHARE },
        ],
        profitTarget: size.profitTarget,
    };
}

function contractLimitsOf(size: FtmoFuturesSize): ContractLimits {
    const tiersOf = (perMini: number): ContractLimitConfig => ({
        kind: ContractLimitKind.Tiered,
        tierBasis: TierBasis.SessionOpenProfit,
        tiers: size.fundedMinisFromProfit.map(([profit, minis]) => ({
            maxContracts: contracts(minis * perMini),
            minBalance: dollars(profit),
        })),
    });
    return {
        evalMicros: contracts(size.evalMinis * MICROS_PER_MINI),
        evalMinis: contracts(size.evalMinis),
        fundedMicros: tiersOf(MICROS_PER_MINI),
        fundedMinis: tiersOf(1),
    };
}
