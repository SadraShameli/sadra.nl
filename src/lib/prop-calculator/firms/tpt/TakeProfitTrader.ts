import {
    type ActivationWindow,
    ActivationWindowKind,
    ConsistencyBasis,
    ConsistencyBoundary,
    ConsistencyRule,
    ConsistencyScope,
    ConsistencyViolationEffect,
    ContractLimitKind,
    contracts,
    DailyLossLimitKind,
    dollars,
    EodTrailingDrawdown,
    FirmId,
    fraction,
    IntradayTrailingDrawdown,
    type PlanInit,
    TradingFirm,
} from '~/lib/prop-calculator/core';
import { lockThresholdAt, planLabel } from '~/lib/prop-calculator/firms/shared';

const SIZES = [
    {
        accountSize: dollars(50_000),
        maxDrawdown: dollars(2000),
        monthlySubscription: 170,
        profitTarget: dollars(3000),
    },
] as const;

type TptSize = (typeof SIZES)[number];

const EXAMPLE_WINDOW: ActivationWindow = {
    days: 19,
    kind: ActivationWindowKind.AtLeast,
};

export class TakeProfitTrader extends TradingFirm {
    readonly displayName = 'Take Profit Trader';
    readonly id = FirmId.Tpt;
    readonly notes = [
        "A passed Test can wait at least 19 days (activationWindow): takeprofittraderhelp.zendesk.com/hc/en-us/articles/15172695563933-Rules-for-Multiple-Accounts, updated 2026-11-28, read 2026-12-24, lets two of seven passed tests wait from 1/17 to 2/5: 'the remaining two successfully passed tests would then become eligible for activation on 2/5/23'. That is only an example and the page names no time limit, so the model stops at its 19 days; the weekly trade rule is one of PRO accounts.",
        "The help center's 'Withdrawal Fees' article states no minimum withdrawal: requests of $250 or less carry a flat $50 fee, waived above $250, which is a fee and not a minimum. takeprofittrader.com's own dashboard error text, 'Withdrawal amount is below the minimum allowed.', implies the app enforces some minimum and publishes no figure, so minPayoutRequest of $0.01 is the tool's reading, a placeholder until a figure is seen, not a published rule.",
        "PRO accounts carry a 50-executions-per-day request (the takeprofittrader.com comparison table marks 'PRO: Yes' and the dashboard rule list reads 'Don't break 50 executions rule'; an execution is any filled trade, regardless of size) with no penalty stated anywhere. It is not modeled: a round trip is at least 2 fills, so the request binds only above about 25 round trips a day.",
        'A one-time buffer-zone gate applies before the first payout only: balance must reach starting balance + max drawdown (e.g. $52,000 for a $50K account) before any withdrawal is possible (help center: "PRO Account Profit Split & Withdrawal Rules"). This is minPayoutProfit in this codebase, not a recurring per-request minimum.',
        'No recurring per-cycle profit requirement exists beyond that one-time buffer-zone gate: takeprofittrader.com confirms PRO payouts have no minimum-profitable-days requirement for withdrawals after the first, so minPayoutProfitPerCycle is left unset rather than guessed; it defaults to $0.',
        "PRO (funded) accounts require at least one traded day per calendar week (Sunday-Friday), confirmed directly against TPT's own PRO Account Rules #3 (Zendesk 15171769361053, updated_at 2026-09-22T12:34:33Z, fetched via the Zendesk Help Center API 2026-09-26 16:50 UTC). N-80: this was previously modeled as a rolling maxConsecutiveIdleDays: 7 counter, which is neither stricter nor looser than the firm's calendar-week rule in every case: an empty calendar week can close the real account after only 5 idle sessions (looser than the old model), while a rolling idle streak spanning two weeks that still leaves one traded session in each week can reach 7 consecutive idle sessions without ever violating the firm's actual rule (stricter than the old model). Replaced with calendarWeekInactivity: { sessionsPerWeek: 5 } (core/InactivityRule.ts, extending Plan and LivePlan alongside maxConsecutiveIdleDays rather than special-casing this firm): the funded account now closes only when a full 5-session calendar week (grouped from the funded phase's own start, the closest this engine's session clock can express 'Sunday-Friday' without a real calendar) traded zero sessions. This repo's own re-audited test-pro.md doc tree directly confirms no such rule exists during the Test stage (the only weekly-trading source, PRO Account Rules #3, is explicitly scoped to PRO), and warns not to assume this shared, Plan-wide field also governs Test; evalMaxConsecutiveIdleDays stays null so a nonzero eval idleDayProbability is never wrongly busted for inactivity. Known gap, disclosed rather than approximated: core/FundedStateValue.ts's exact DP solver (`optimize dp`) reads Plan.maxConsecutiveIdleDays directly and has no calendar-week concept of its own, so a PRO funded DP run with a nonzero idle-day probability now models zero inactivity closure for this plan (the old, imperfect rolling-7 counter at least modeled something); only the Monte Carlo simulator (simulate()/runDay) models the real rule. Both paths are inert at the default idleDayProbability of 0.",
        "Contract limit (6 minis / 60 micros, flat across eval and funded) was previously unmodeled entirely, confirmed directly against TPT's own PRO Account Rules Rule 2 (Zendesk 15169066911133, updated_at 2026-06-07, fetched via the Zendesk Help Center API 2026-09-26 16:50 UTC: '$50,000 6 Contracts / 60 Micros') and by takeprofittrader.com's own per-size leverage table. This repo's own re-audited test-pro.md doc tree confirms the Eval-stage figure directly but states the PRO/funded-stage figure is only carried over from the Eval table by inference (no separate PRO-specific contract-limit table exists in its own sources), not independently, separately confirmed the way the Eval-stage figure is. The modeled value (6/60, flat across both stages) is unaffected either way, since both stages use the same number regardless of confirmation route.",
        "Normal, ongoing payouts ARE a flat 80% split, gated only by the one-time buffer-zone clearance above (takeprofittrader.com's own Payout Policy: 'In the PRO account, the profit split is 80/20... You can withdraw your profits at 80% once you reach the level of your maximum drawdown'). A separate, narrow, NOT-modeled mechanic exists for 'Withdrawing from the Buffer': profit left unclaimed inside the buffer zone can only be recovered after the PRO account has been terminated, and that one-time recovery is split 50% if the account survived 60 or fewer TRADING days (not calendar days) before its last trading day, 80% if it survived more than 60, evaluated once, at termination, against total trading days survived, not an ongoing per-payout schedule. This is a genuinely different mechanic from an everyday withdrawal (point-in-time, termination-only, keyed off leftover buffer profit) and is not modeled by this engine, which has no bust/termination hook for a one-time leftover-profit split; documented here as a confirmed-but-unmodeled fact rather than approximated.",
        "The reset fee modeled here ($99) is TPT's own confirmed EVALUATION-phase reset price, matching exactly what this engine's reset mechanic represents (retrying a busted eval). A separate, much higher $649 FUNDED/PRO account reset option also exists (buy back into the same funded account after a funded-phase bust, up to 3 times, per the Overview tab's 'Pro Account Reset Option'), but it is not modeled for TPT: the engine's opt-in same-account funded reset (Plan.fundedReset, CLI --funded-reset) is set only on Alpha Futures plans today, and this plan sets no fundedReset, so --funded-reset has no effect here and a busted PRO account is replaced by a fresh eval cycle.",
        "This firm's own site shows two different minimum-trading-day figures for the same Test-phase requirement: the plan-card detail panel says 3 days (matching minTradingDays here), the Overview tab's own Consistency Rules section separately states 5 days. This repo's own re-audited test-pro.md doc tree resolves this: it is not an unreconciled conflict but a date-based policy change, directly confirmed by the 50AND3 promo FAQ: 3 days for Test accounts purchased from August 17th onward, 5 days for earlier accounts and their resets (only the year, 2026, attached to that cutoff is separately unconfirmed; the day-count split itself is a directly-sourced fact). The modeled value (3) is correct for new purchases under this reading.",
        'PRO+ (the live-capital account, modeled in TptLive.ts): $0 start and an EOD trailing drawdown "equivalent to the starting drawdown of the original PRO account", trailing up with realized end-of-day profit and stopping at $0 where it remains, which is $2,000 for a $50,000 PRO account and matches this file\'s own maxDrawdown at the $50K tier (PRO+ Account Upgrade Process, Zendesk 15171978600349, updated_at 2026-09-28T18:50:50Z). The same article says $5,000 of the PRO account\'s profit is frozen while the PRO+ is active and that anything above it can be withdrawn at once under the PRO profit split; this tool does not model the frozen $5,000 (Zendesk 15171978600349). PRO+ Account Rules (Zendesk 15172006753821, updated_at 2026-09-28T18:50:50Z) state the weekly trading requirement: at least one traded day per calendar week, Sunday to Friday, a traded day being at least one round-trip. Of the three articles fetched, only Advantages of PRO+ (Zendesk 15171929948829, updated_at 2026-09-28T18:50:50Z: "90/10 profit split, where the trader keeps 90% of the profits") states the 90/10 split (up from PRO\'s 80/20), and neither the PRO+ Account Rules nor the Upgrade Process says it; the PRO+ Development cooldown article (Zendesk 39331980656925, updated_at 2026-09-28T18:50:50Z) separately says "Live payouts split 90/10". Of the three articles fetched, only Advantages of PRO+ (Zendesk 15171929948829) states "No buffer zone requirement for withdrawal", and neither the PRO+ Account Rules nor the Upgrade Process says it either. No +$100 lock buffer, unlike Apex and Tradeify, is this tool\'s reading of a drawdown that stops at $0, since none of the three articles mentions a lock buffer. All three articles were fetched through the Zendesk Help Center API on 2026-10-02.',
        "Two PRO+/TptLive.ts engine bugs found and fixed this pass. (1) LivePlan.withdrawableAmount() previously returned $0 for every plan until liveDrawdown.threshold locked, directly contradicting PRO+'s own \"no buffer zone requirement for withdrawal\" (Advantages of PRO+, Zendesk 15171929948829): PRO+ could withdraw at any time, pre- or post-lock, but the engine gated the entire cushion behind a lock event PRO+ doesn't require. Added a new LivePlanInit.requiresLockForWithdrawal flag (default true, preserving every other live firm's existing behavior byte-for-byte) and set it false only for TptLive.ts. Both PRO+ builders also set payoutFloor: dollars(0) (PRO+ Account Upgrade Process, Zendesk 15171978600349: 'The PRO+ account will begin with a $0 balance'; 'Any remaining profits within the PRO+ account... will be eligible for withdrawal'), so a withdrawal takes only positive balance and never the drawdown allowance below the $0 start. (2) LivePlanInit had no inactivity/idle-day concept at all; LiveAccountState already carried an unused consecutiveIdleDays field, but nothing incremented or checked it, so PRO's own funded-phase weekly-trading requirement had no live-stage equivalent to carry into PRO+. Added LivePlanInit.maxConsecutiveIdleDays plus idleDayProbability threading through runLiveDay/runLiveHorizon/simulateLiveAccount (mirroring the exact funded-phase pattern in simulator/day.ts), and set PRO+'s own maxConsecutiveIdleDays to 7 by direct analogy to PRO's own weekly rule. At the time, the live-stage cadence itself had not been independently re-confirmed against a PRO+-specific primary source. This repo's own re-audited pro-plus.md doc tree has since confirmed it directly: its own Inactivity Rule row states the Weekly Trading Requirement as a PRO+ Account Rule in its own right, sourced from a Zendesk article distinct from the one covering PRO's weekly rule, not merely inherited by analogy. N-80 replaced both builders' maxConsecutiveIdleDays: 7 with calendarWeekInactivity: { sessionsPerWeek: 5 }, the same calendar-week rule now modeled for PRO's own funded phase, since the confirmed source describes a weekly requirement, not a 7-session rolling one.",
        "The NOFEE40 coupon code's exact mechanics are two separate fields from the same code: 40% off the monthly Test subscription and a separate 100% activation-fee waiver, with unlimited/uncapped stacking across accounts confirmed (no multi-account bulk discount exists on top of it, per TPT's own FAQ).",
        "PRO+ Development (pro-plus.md), previously entirely unmodeled, is now built in TptLive.ts as `buildTptLiveDevelopmentPlan` (50K-origin tier only): a reduced-risk live sub-variant with its own $1,250 EOD drawdown (vs. standard PRO+'s $2,000, same $0-flush-lock mechanic), a $1,000 soft-breach Daily Loss Limit, and a flat 2 mini / 20 micro contract cap (separate minis and micros entries in LivePlanInit.contractLimits, picked per instrument by LivePlan.maxContractsFor): these three are the only named differences from standard PRO+ per pro-plus.md's own 'three differences' framing, so every other field (starting balance, payout split/frequency, requiresLockForWithdrawal: false, the calendar-week trading requirement) is carried over unchanged. Building this required relaxing a real architectural constraint: `core/LivePlan.ts` previously threw if both `liveDrawdown` and `liveDailyLossLimit` were set, an either/or assumption that held for every live firm modeled before now but doesn't fit Development, which genuinely needs both simultaneously (a hard-breach EOD drawdown AND an independent same-day-pause DLL). Traced `isBust`/`isDayLockedOut`/`withdrawableAmount` and confirmed they already check `liveDrawdown`/`liveDailyLossLimit` independently of each other, so removing the mutual-exclusivity guard (keeping the 'at least one must be set' check) is behavior-preserving for every existing live firm and correctly enables Development's combination; `runLiveDay`'s existing `isDayLockedOut` handling (`break`, not a bust) already matches pro-plus.md's own 'pauses you, doesn't fail you' soft-breach description with no simulator changes needed. Not wired into `firms/index.ts`'s `LIVE_PLAN_BUILDERS` map: that registry is one live-plan-per-FirmId by design (used by the CLI's `prop live` command), and TPT's slot there already represents standard PRO+. Exposing a second, discretionary live tier for the same firm needs a registry/CLI decision beyond this data-modeling change, so `buildTptLiveDevelopmentPlan` is exported standalone (from TptLive.ts and firms/index.ts) for direct/programmatic use instead.",
        "Plan.isPassed() previously treated any consistency-rule violation as an outright eval failure, but Rule 5 (Zendesk 15170316538013, updated 2026-09-22) directly confirms TPT's own mechanic is fundamentally different: tripping the 50%-best-day rule does not fail the eval, it raises the required net P/L to more than twice the best trading day's own net P/L, not twice the fixed profit target ('your best trading day must be below 50% of your total net profits'; 'Updated Profit Goal > High Profit Day's Net P/L x 2'; worked example: '$2,000 x 2 = $4,000 ... you must make more than $4000 to meet the consistency rule'). Added a `ConsistencyViolationEffect` enum (`Fail`/`DoubleTarget`) to `ConsistencyRule`, defaulting to `Fail` (preserving every other firm's existing binary pass/fail behavior byte-for-byte); Plan.isPassed() now requires `profit > 2 * state.bestDayProfit` (strictly greater, matching the worked example's 'more than', not 'at least') instead of failing outright when the rule's effect is `DoubleTarget`. Set here via the fourth ConsistencyRule constructor argument, paired with `ConsistencyBoundary.Inclusive` (the fifth argument) so a best day at exactly 50% of net profit still counts as violated, matching 'must be below 50%' rather than 'at or below'. core/EvalStateValue.ts's exact-DP grid ceiling (`maxTrackedProfitLike`) is widened to twice the whole untracked ceiling (target plus drawdown plus action margin), not just twice the profit target, when this effect is set, since the best day the rule compares against can itself grow up to that same margin. core/LadderSearch.ts's ladder search now replays each sampled day on a real AccountState and decides a pass with Plan.isPassed(), so it applies the same DoubleTarget rule: a violation keeps the attempt trading toward more than twice its own best day, as in the main Monte Carlo simulator (simulator/evalPhase.ts) and the exact DP solver (EvalStateValue.ts).",
    ];
    readonly plans = SIZES.map((s) => this.buildPlan(buildPlan(s)));
    readonly website = 'https://takeprofittrader.com';
}

const MAX_FUNDED_ACCOUNTS = 5;

function buildPlan(size: TptSize): PlanInit {
    return {
        accountSize: size.accountSize,
        activationWindow: EXAMPLE_WINDOW,
        calendarWeekInactivity: { sessionsPerWeek: 5 },
        consistency: new ConsistencyRule(
            ConsistencyScope.Eval,
            fraction(0.5),
            ConsistencyBasis.Cycle,
            ConsistencyViolationEffect.DoubleTarget,
            ConsistencyBoundary.Inclusive,
        ),
        contractLimits: {
            evalMicros: contracts(60),
            evalMinis: contracts(6),
            fundedMicros: {
                kind: ContractLimitKind.Flat,
                maxContracts: contracts(60),
            },
            fundedMinis: {
                kind: ContractLimitKind.Flat,
                maxContracts: contracts(6),
            },
        },
        drawdown: new EodTrailingDrawdown({
            amount: size.maxDrawdown,
            lock: {
                atProfit: size.maxDrawdown,
                lockedThreshold: lockThresholdAt(0),
            },
        }),
        evalDailyLossLimit: { kind: DailyLossLimitKind.None },
        evalMaxConsecutiveIdleDays: null,
        fees: {
            activation: dollars(130),
            monthlySubscription: dollars(size.monthlySubscription),
            oneTimeEval: dollars(0),
            reset: dollars(99),
        },
        fundedDrawdown: new IntradayTrailingDrawdown({
            amount: size.maxDrawdown,
            lock: {
                atProfit: size.maxDrawdown,
                lockedThreshold: lockThresholdAt(0),
            },
        }),
        id: { accountSize: 50_000, firm: FirmId.Tpt },
        label: planLabel(size.accountSize, 'Test → PRO'),
        maxFundedAccounts: MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: 0,
        minPayoutProfit: size.maxDrawdown,
        minPayoutRequest: dollars(0.01),
        minTradingDays: 3,
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(0.8) },
        ],
        profitTarget: size.profitTarget,
    };
}
