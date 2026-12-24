import {
    ConsistencyRule,
    ConsistencyScope,
    ContractLimitKind,
    contracts,
    type DailyLossLimitConfig,
    DailyLossLimitKind,
    dollars,
    EodTrailingDrawdown,
    FirmId,
    fraction,
    KEPT_PASS,
    PayoutBuffer,
    PayoutFloorEffect,
    PayoutProfitPool,
    PlanAvailability,
    type PlanInit,
    profitShareMultiplier,
    RetryKind,
    TierBasis,
    TradeifyVariant,
    TradingFirm,
} from '~/lib/prop-calculator/core';
import { lockThresholdAt, planLabel } from '~/lib/prop-calculator/firms/shared';

const PROFIT_TARGET_RATIO = 0.06;
const LOCK_OFFSET = 100;
const SELECT_RESET_FEE = 119;

const CONTRACT_LIMITS = {
    evalMicros: contracts(40),
    evalMinis: contracts(4),
    fundedMicros: {
        kind: ContractLimitKind.Flat,
        maxContracts: contracts(40),
    },
    fundedMinis: {
        kind: ContractLimitKind.Flat,
        maxContracts: contracts(4),
    },
} as const;

const SELECT_CONTRACT_LIMITS = {
    evalMicros: contracts(40),
    evalMinis: contracts(4),
    fundedMicros: {
        kind: ContractLimitKind.Tiered,
        tierBasis: TierBasis.PeakSessionCloseProfit,
        tiers: [
            { maxContracts: contracts(20), minBalance: dollars(0) },
            { maxContracts: contracts(30), minBalance: dollars(1500) },
            { maxContracts: contracts(40), minBalance: dollars(2000) },
        ],
    },
    fundedMinis: {
        kind: ContractLimitKind.Tiered,
        tierBasis: TierBasis.PeakSessionCloseProfit,
        tiers: [
            { maxContracts: contracts(2), minBalance: dollars(0) },
            { maxContracts: contracts(3), minBalance: dollars(1500) },
            { maxContracts: contracts(4), minBalance: dollars(2000) },
        ],
    },
} as const;

const SCALING_FUNDED_DLL: DailyLossLimitConfig = {
    kind: DailyLossLimitKind.Tiered,
    tierBasis: TierBasis.PeakIntradayProfit,
    tiers: [
        {
            dailyLossLimit: dollars(1250),
            maxContracts: contracts(4),
            minProfit: dollars(0),
        },
        {
            dailyLossLimit: dollars(2000),
            maxContracts: contracts(4),
            minProfit: dollars(3000),
        },
    ],
};

const GAUNTLET_MAX_PAYOUTS = 5;

const GROWTH_GAUNTLET = {
    accountSize: dollars(50_000),
    evalCost: dollars(136),
    maxDrawdown: dollars(2000),
    minPayoutProfit: dollars(3000),
} as const;

const GROWTH_SIZES = [
    {
        accountSize: dollars(50_000),
        evalCost: 145,
        maxDrawdown: dollars(2000),
        minPayoutProfit: dollars(3000),
        resetFee: 95,
    },
] as const;

const SELECT_SIZES = [
    {
        accountSize: dollars(50_000),
        evalCost: 174,
        maxDrawdown: dollars(2000),
        resetFee: SELECT_RESET_FEE,
    },
] as const;

const LIGHTNING_SIZES = [
    {
        accountSize: dollars(50_000),
        evalCost: 492,
        maxDrawdown: dollars(2000),
        minPayoutProfit: dollars(3000),
        resetFee: 492,
    },
] as const;

type TradeifyGrowthSize = (typeof GROWTH_SIZES)[number];
type TradeifyLightningSize = (typeof LIGHTNING_SIZES)[number];
type TradeifySelectSize = (typeof SELECT_SIZES)[number];

export class Tradeify extends TradingFirm {
    readonly displayName = 'Tradeify';
    readonly id = FirmId.Tradeify;
    readonly notes = [
        "A Select Flex request is half of the whole profit (up to the cap), also when less than that was earned since the last payout; new profit is only a condition. help.tradeify.co/en/articles/12853966-select-flex-and-select-daily-payout-policies, text saved 2026-09-18: 'The 50% is calculated from your TOTAL profit position (current balance minus starting balance), not just the profit made during the current cycle.' Its example allows $2,000 at $54,000. The site refused a direct read on 2026-12-24 (HTTP 403).",
        "A passed evaluation can be kept (activationWindow): help.tradeify.co/en/articles/10468251-how-many-simulated-funded-accounts-can-i-have-at-once, article date July 22, 2026, text saved 2026-09-18: 'You can pass as many evaluations as you want and bank those completions for later. For example, if you pass 10 evaluations, you can activate 5 funded accounts right away and hold the remaining 5 passed evaluations until a funded account slot opens up.' It names no time limit, and no page read says whether the weekly trade rule also covers a banked pass. The site refused a direct read on 2026-12-24 (HTTP 403).",
        "Read again 2026-12-23 (tradeify.co). Growth is no longer sold; Growth Gauntlet replaces it: $136 list at 50K without resets, no consistency rule in the evaluation, 40% per payout when funded, a payout once the balance is $3,000 above the start, at most $1,500 a payout, and the account ends after 5 payouts without a live stage. The funded daily loss limit is not stated, so the evaluation's $1,250 is assumed to carry over. Select at 40% consistency costs $174 with a $119 reset (the 30% version $145 and $99, the 50% version $216 and $149; neither is modeled). maxFundedAccounts is 1 on every plan because the help center limits residents of the Netherlands to one simulated funded account at a time (article 10468251, read as search text because the page answers 403; whether Gauntlet accounts count is not stated); everyone else may hold 5. The Funded Trader Agreement section 6.6 also forbids running the same bot at another firm. Not modeled: Miami (its payout cap is not stated) and the 300K size.",
        'Select Daily funded payouts can be requested up to 2x the fresh profit earned since the prior payout, not a flat percentage of profit like Select Flex. That multiplier is payoutProfitShare; the hard per-account dollar ceiling is payoutRequestCap; the required balance buffer above starting balance is payoutBuffer.',
        "Select Daily's payoutRequestCap at 50K is $1,250 for an account purchased on or after Sep 1, 2026 and $1,000 for one purchased before it, both stated by Tradeify's own Select Flex and Select Daily Payout Policies article (12853966, dateModified 2026-09-10) as the Daily Continuity Rule: up to 2x the profit earned since the last payout, capped at $1,000 for a 50K account before Sep 1st, 2026 and $1,250 after it. Not fetched live: help.tradeify.co answered a Cloudflare 403 on 2026-10-02 and is not worked around, so these figures rest on the user's paste of the article on 2026-09-23, kept in select-daily.md. The engine models a new purchase, so it carries $1,250.",
        "Select Flex's payoutRequestCap at 50K is $2,500 for an account purchased after Sep 1st, 2026 and $3,000 for one purchased before it, both stated by Tradeify's own Select Flex and Select Daily Payout Policies article (12853966, dateModified 2026-09-10) as up to 50% of total profits (current balance minus starting balance), capped at $3,000 per payout before and $2,500 per payout after. Not fetched live: help.tradeify.co answered a Cloudflare 403 on 2026-10-02 and is not worked around, so these figures rest on the user's paste of the article on 2026-09-23, kept in select-flex.md. The engine models a new purchase, so it carries $2,500.",
        "Lightning's minDaysAfterPassForPayout is 0, following the dedicated Lightning Funded Account Payout Policy article (intercom.help 10495932, dateModified 2026-09-10, fetched live 2026-09-26 16:51 UTC): 'Minimum Days Traded: No Minimum Trading Day Count. You can request a payout after any number of trading days.' Tradeify's own homepage (tradeify.co, LightningData 50K field, same fetch) separately reads 'Payout Frequency: 5 Days', an unresolved conflict between two first-party surfaces (U27, PT-71 triage); the engine keeps 0, following the dedicated policy article rather than the homepage's summary field.",
        "Lightning's minPayoutRequest is set explicitly to match its own payoutLadder.minRequestAmount ($1,000). Left unset, it would default to $0 (Plan.ts), and FundedCycleTracker.tryPayout already enforces payoutLadder.minRequestAmount ahead of plan.minPayoutRequest for laddered plans, so setting it explicitly keeps `prop plans` showing the same $1,000 minimum the engine enforces.",
        "All four plans require at least one trade per calendar week (Monday-Friday) to stay active, previously unmodeled (maxConsecutiveIdleDays was unset firm-wide). Set to 7 for all four plans, matching the same mechanism used elsewhere in this codebase. An earlier pass here framed this as a funded-stage-only rule (citing Tradeify's in-app Overview tab, 'Maximum Account Idle Time (Funded Accounts)'); Tradeify's own public Guidelines for Traders help article was since re-read directly and states the rule applies to both evaluation and funded accounts ('To keep your funded or evaluation account active, you must place at least one trade per week'), corroborated by Tradeify's Funded Trader Agreement (Section 6.9). Tradeify sets no evalMaxConsecutiveIdleDays override, so Plan.maxConsecutiveIdleDaysFor applies the same 7-day limit to both the evaluation and funded phases, and the numeric value (7) and its effect are unchanged; only the note's characterization of scope was wrong, now corrected. The in-app Overview tab panel this note previously cited could not be independently re-checked (JS-rendered, blocked to every fetch method tried), so it's unknown whether Tradeify's own two surfaces actually agree with each other.",
        "Select's evaluation-phase 40% consistency rule can be paid-upgraded to a looser 50% limit (with a 2-day minimum pass period) for an extra fee, confirmed on Tradeify's own Overview tab but not modeled: both Select plans carry only the default ConsistencyRule(ConsistencyScope.Eval, fraction(0.4)), and no plan variant or opt-in exists for the upgrade, unlike Lucid's DLL toggle, which is modeled as separate LucidVariant.Pro/ProNoDll and FlexDll/Flex plans. Tradeify's own Pricing Reference help article (14369021, dateModified 2026-09-01, fetched live 2026-09-26 16:51 UTC) states the add-on directly: 'Select Evaluation with 50% Consistency Add-on ... Select 50K $205 $135' against the standard 'Select 50K $165 $109', i.e. $205 eval / $135 reset at 50K (+$40 / +$26 over standard), not the +$200 at 50K this note previously recorded as a correction from a 2026-09-17 live checkout screenshot. That checkout reading is kept here as a recorded conflicting observation against the article's own $205/$135 figures, not as the corrected value. The 'scales by account size' framing for the other three sizes remains unconfirmed (only 50K's checkout was observed directly). (Read before 2026-12-23: prices or limits in it may be superseded by the first note.)",
        "Select Daily and Select Flex may be the same underlying evaluation product previewed under two different post-pass payout tracks rather than two genuinely separate purchasable challenges: both are priced identically ($165 list) with an identical reset fee, and Tradeify's own Overview tab states 'You do NOT choose your payout policy until after you pass the evaluation.' Modeled here as two independently simulatable plan variants (a trader picks which payout track to assume in advance for simulation purposes), not as two separate purchases a trader would make simultaneously. (Read before 2026-12-23: prices or limits in it may be superseded by the first note.)",
        "Select's reset fee is $109 (SELECT_RESET_FEE) on the no-code checkout basis (T4), re-checked 2026-09-23: tradeify.co's homepage pricing picker (SelectData 50K on all three broker tabs, site 'Last Published: Wed Sep 23 2026') reads ['Reset Fee', '$109', { tooltip: 'Allowed up to 10 resets per month' }], and Tradeify's own Pricing Reference help article (14369021, updated 2026-09-01, user-pasted) reads 'Select 50K | $165 | $109'. tradeify.co/select-plan, built in the same site publish, still shows $99 from an older, separately kept data copy (its coupon field and other sizes also differ from the homepage); that page is where the engine's earlier $99 came from. The reset itself is charged in the logged-in dashboard, which could not be viewed, so $109 follows two of the three first-party sources, including the main picker. The $159/month-subscription-with-free-reset story some secondary sources described turned out to belong to Tradeify's separate Lightning product, not Select. (Read before 2026-12-23: prices or limits in it may be superseded by the first note.)",
        "A monthly-renamed promo code is confirmed running 4+ consecutive months at 30-50% off, standing rather than seasonal. The bulkDiscount mechanism already modeled on this file's Growth/Select plans is self-documenting in code, so this note is about the separate coupon-code discount only. A live checkout screenshot (2026-09-17) shows the exact current tiering: the banner reads '40% off, 5 time use, then 30% off', and a real 5x Select-50K bundle order in that same checkout applied exactly 30% (-$294.90 off a $983.00 pre-discount subtotal), confirming the code drops from 40% to 30% after its first 5 uses, not a vague 30-50% range. The same checkout independently reconfirms this file's modeled bulkDiscount percent exactly: 5 x $165 list = $825, 5% off = $41.25, matching the displayed 'save $42 extra' to the dollar, and the discount applied only to the account cost, not to the separate +$200 consistency-upgrade add-on, consistent with this codebase's own scoping of the bundle discount (Plan.purchaseDiscounts' bundlePercent) to the activation fee and the first eval fee only. (Read before 2026-12-23: prices or limits in it may be superseded by the first note.)",
        "The site's own live pricing data explicitly tags $50K Growth/Select/Lightning as `subscription: 'one time'`: no monthly fee exists for any of them, matching this codebase's existing model exactly; no change needed.",
        "A separate, unrelated $359-to-$251 'before/after' banner appears on the same pricing page and is likely a non-functional template artifact rather than real per-tier pricing (the identical pair appears on every account-size card regardless of the labeled size, and is static across snapshots months apart), not encoded anywhere, flagged here only so a future re-check doesn't mistake it for a real, missed discount.",
        "Select Daily's and Select Flex's funded contract limit was first modeled as a flat 4 mini/40 micro from day one, matching Growth's and Lightning's convention. This repo's own re-audited select-daily.md/select-flex.md doc tree confirms both Select products instead scale: SELECT_CONTRACT_LIMITS gives both a ContractLimitKind.Tiered funded ramp of 2/20 from $0 profit, 3/30 from $1,500, 4/40 from $2,000 (the ceiling), keyed on account profit rather than raw balance, the same convention Apex's and E8 Zero's tiered limits use; PositionSizing.ts's contractLimitAt resolves the tier through maxContractsAt with the full TierProfitContext. Growth and Lightning are unaffected: their docs confirm the flat 4/40 funded limit in CONTRACT_LIMITS. The tier was then recomputed on every trade from live intraday profit, and later re-derived each session from the prior close (TierBasis.SessionOpenProfit), which dropped the cap back to 3/30 or 2/20 after a losing day or a Select Flex payout. Tradeify's 'Select Flex and Select Daily Payout Policies' help article (12853966, user-pasted 2026-09-23) says both plans 'use the same contract scaling structure', that the tiers key on EOD equity with 'Next day limits increase', and that 'Scaling triggers are cumulative - once you reach a higher tier, you retain those limits even if your balance fluctuates'. Corrected: both fundedMicros and fundedMinis use TierBasis.PeakSessionCloseProfit, so a tier unlocks from the session after the first close at or above its threshold and is never lost for the life of that funded account (a new funded account starts back at 2/20). The simulator reads AccountState.peakDayCloseProfit and the funded DP tracks the same peak through its ratchet dimension, so both size from the same retained tier.",
        "Select Flex's 50% payout-eligibility cap was modeled via payoutProfitShare, which FundedCycleTracker computes against cycle-since-last-payout profit, not total account profit. select-flex.md's own worked payout example computes the 50% share against TOTAL profit since the account's starting balance, not cycle profit, confirmed by re-deriving the doc's own second-payout example against the two formulas (cycle-based gave $1,375, the doc's stated figure is $2,000). Select Daily's own identical-looking payoutProfitShare usage is unaffected: its own worked example explicitly bases its 2x multiplier on cycle-since-last-payout profit, so cycle-based is correct there. Corrected: Select Flex now uses payoutBalanceShareCap (fraction of total accountProfit, an existing PlanInit field) instead of payoutProfitShare.",
        "Growth's and Lightning's scaling funded Daily Loss Limit (SCALING_FUNDED_DLL: $1,250, rising to $2,000 once the balance reaches $53,000, 6% profit, on a 50K account) was first selected from live intraday profit, so the higher DLL applied mid-session the instant the balance crossed the threshold, and then from the highest session close, so a session that touched $53,000 and closed below it kept the $1,250 limit. Tradeify's 'Rules: Daily Loss Limit' help article (10468321, user-pasted 2026-09-23) says 'When your account reaches 6% profit (balance reaches the threshold below), your DLL increases to match your drawdown amount. This larger DLL takes effect the NEXT trading session', gives the example 'If you reach $53,000 on a 50K account during Monday's session, the increased DLL applies starting Monday evening at 6:00 PM ET', and never mentions a revert. Corrected: SCALING_FUNDED_DLL uses TierBasis.PeakIntradayProfit, so the tier comes from the highest intraday profit the account has reached after any trade in a completed session, applies from the next session, and never falls back after a losing day or a withdrawal (a new funded account starts back at $1,250). The simulator tracks AccountState.intradayHighProfit after every trade and commits it to AccountState.peakIntradayProfit at each session close; the funded DP ratchets on the same intraday reach within the day and applies it from the next day start. The reach is measured on closed-trade balances, not on open-trade excursions. Other firms choose their own basis per config: Apex's PA Level daily loss limit and contract tiers and TopStep's Live Funded Account daily loss limit use TierBasis.SessionOpenProfit (set from the prior session close).",
        "Lightning Funded has no reset mechanism at all per its own sources ('failure is permanent, must purchase a new account'), but fees.reset still carries a $492 value (LIGHTNING_SIZES.resetFee) that the engine never charges: an isInstantFunded eval attempt passes on day 0, so plan.retryFee is never called, a funded bust ends the trial with no replacement purchase, and optimize dp and prop ladder refuse instant-funded plans, so the figure only appears in displays such as `prop plans`. This repo's own re-audited lightning.md doc tree independently flags this as a genuine engine/doc disagreement; it is documented here rather than zeroed, and zeroing it would change only that displayed figure, not any simulated cost.",
    ];
    readonly plans = [
        ...GROWTH_SIZES.map((s) => this.buildPlan(buildGrowthPlan(s))),
        this.buildPlan(buildGrowthGauntletPlan()),
        ...SELECT_SIZES.map((s) => this.buildPlan(buildSelectFlexPlan(s))),
        ...SELECT_SIZES.map((s) => this.buildPlan(buildSelectDailyPlan(s))),
        ...LIGHTNING_SIZES.map((s) => this.buildPlan(buildLightningPlan(s))),
    ];
    readonly website = 'https://tradeify.co';
}

const NETHERLANDS_MAX_FUNDED_ACCOUNTS = 1;
const INACTIVITY_CLOSURE_DAYS = 7;

function buildGrowthGauntletPlan(): PlanInit {
    const { accountSize, evalCost, maxDrawdown, minPayoutProfit } =
        GROWTH_GAUNTLET;
    return {
        accountSize,
        activationWindow: KEPT_PASS,
        consistency: new ConsistencyRule(
            ConsistencyScope.Funded,
            fraction(0.4),
        ),
        contractLimits: CONTRACT_LIMITS,
        drawdown: new EodTrailingDrawdown({ amount: maxDrawdown }),
        evalDailyLossLimit: {
            amount: dollars(1250),
            kind: DailyLossLimitKind.Flat,
        },
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: evalCost,
            reset: evalCost,
            retry: RetryKind.Rebuy,
        },
        fundedDrawdown: new EodTrailingDrawdown({
            amount: maxDrawdown,
            lock: {
                atProfit: dollars(maxDrawdown + LOCK_OFFSET),
                lockedThreshold: lockThresholdAt(LOCK_OFFSET),
            },
        }),
        id: {
            accountSize: 50_000,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.GrowthGauntlet,
        },
        label: planLabel(accountSize, 'Growth Gauntlet'),
        maxConsecutiveIdleDays: INACTIVITY_CLOSURE_DAYS,
        maxFundedAccounts: NETHERLANDS_MAX_FUNDED_ACCOUNTS,
        maxLifetimePayouts: GAUNTLET_MAX_PAYOUTS,
        minDaysAfterPassForPayout: 0,
        minPayoutProfit,
        minPayoutProfitPerCycle: minPayoutProfit,
        minPayoutRequest: dollars(500),
        minTradingDays: 1,
        payoutFloorEffect: PayoutFloorEffect.LockAtPlanFloor,
        payoutProfitPool: PayoutProfitPool.AccountProfit,
        payoutRequestCap: dollars(1500),
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(0.9) },
        ],
        profitTarget: dollars(accountSize * PROFIT_TARGET_RATIO),
    };
}

function buildGrowthPlan(size: TradeifyGrowthSize): PlanInit {
    const profitTarget = dollars(size.accountSize * PROFIT_TARGET_RATIO);
    return {
        accountSize: size.accountSize,
        activationWindow: KEPT_PASS,
        availability: PlanAvailability.Discontinued,
        bulkDiscount: { minAccounts: 5, percent: fraction(0.05) },
        consistency: new ConsistencyRule(
            ConsistencyScope.Funded,
            fraction(0.35),
        ),
        contractLimits: CONTRACT_LIMITS,
        drawdown: new EodTrailingDrawdown({ amount: size.maxDrawdown }),
        evalDailyLossLimit: {
            amount: dollars(1250),
            kind: DailyLossLimitKind.Flat,
        },
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: dollars(size.evalCost),
            reset: dollars(size.resetFee),
        },
        fundedDailyLossLimit: SCALING_FUNDED_DLL,
        fundedDrawdown: new EodTrailingDrawdown({
            amount: size.maxDrawdown,
            lock: {
                atProfit: dollars(size.maxDrawdown + LOCK_OFFSET),
                lockedThreshold: lockThresholdAt(LOCK_OFFSET),
            },
        }),
        id: {
            accountSize: 50_000,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.Growth,
        },
        label: planLabel(size.accountSize, 'Growth'),
        maxConsecutiveIdleDays: INACTIVITY_CLOSURE_DAYS,
        maxFundedAccounts: NETHERLANDS_MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: 5,
        minPayoutProfit: size.minPayoutProfit,
        minPayoutProfitPerCycle: dollars(0.01),
        minPayoutRequest: dollars(500),
        minQualifyingDayProfit: dollars(150),
        minTradingDays: 1,
        payoutFloorEffect: PayoutFloorEffect.LockAtPlanFloor,
        payoutLadder: {
            capsAtLastStep: true,
            minRequestAmount: dollars(500),
            steps: [1500, 2000, 2500, 3000],
        },
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(0.9) },
        ],
        profitTarget,
    };
}

function buildLightningPlan(size: TradeifyLightningSize): PlanInit {
    return {
        accountSize: size.accountSize,
        consistency: null,
        contractLimits: CONTRACT_LIMITS,
        drawdown: new EodTrailingDrawdown({ amount: size.maxDrawdown }),
        evalDailyLossLimit: SCALING_FUNDED_DLL,
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: dollars(size.evalCost),
            reset: dollars(size.resetFee),
        },
        fundedConsistencyLadder: {
            steps: [fraction(0.2), fraction(0.25), fraction(0.3)],
        },
        fundedDailyLossLimit: SCALING_FUNDED_DLL,
        fundedDrawdown: new EodTrailingDrawdown({
            amount: size.maxDrawdown,
            lock: {
                atProfit: dollars(size.maxDrawdown + LOCK_OFFSET),
                lockedThreshold: lockThresholdAt(LOCK_OFFSET),
            },
        }),
        id: {
            accountSize: 50_000,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.Lightning,
        },
        isInstantFunded: true,
        label: planLabel(size.accountSize, 'Lightning Funded'),
        maxConsecutiveIdleDays: INACTIVITY_CLOSURE_DAYS,
        maxFundedAccounts: NETHERLANDS_MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: 0,
        minPayoutProfit: size.minPayoutProfit,
        minPayoutProfitPerCycle: dollars(2000),
        minPayoutRequest: dollars(1000),
        minTradingDays: 0,
        payoutFloorEffect: PayoutFloorEffect.LockAtPlanFloor,
        payoutLadder: {
            capsAtLastStep: true,
            minRequestAmount: dollars(1000),
            steps: [2000, 2000, 2000, 2500],
        },
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(0.9) },
        ],
        profitTarget: dollars(0),
    };
}

function buildSelectDailyPlan(size: TradeifySelectSize): PlanInit {
    const profitTarget = dollars(size.accountSize * PROFIT_TARGET_RATIO);
    return {
        accountSize: size.accountSize,
        activationWindow: KEPT_PASS,
        bulkDiscount: { minAccounts: 5, percent: fraction(0.05) },
        consistency: new ConsistencyRule(ConsistencyScope.Eval, fraction(0.4)),
        contractLimits: SELECT_CONTRACT_LIMITS,
        drawdown: new EodTrailingDrawdown({ amount: size.maxDrawdown }),
        evalDailyLossLimit: { kind: DailyLossLimitKind.None },
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: dollars(size.evalCost),
            reset: dollars(size.resetFee),
        },
        fundedDailyLossLimit: {
            amount: dollars(1000),
            kind: DailyLossLimitKind.Flat,
        },
        fundedDrawdown: new EodTrailingDrawdown({
            amount: size.maxDrawdown,
            lock: {
                atProfit: dollars(size.maxDrawdown + LOCK_OFFSET),
                lockedThreshold: lockThresholdAt(LOCK_OFFSET),
            },
        }),
        id: {
            accountSize: 50_000,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.SelectDaily,
        },
        label: planLabel(size.accountSize, 'Select Daily'),
        maxConsecutiveIdleDays: INACTIVITY_CLOSURE_DAYS,
        maxFundedAccounts: NETHERLANDS_MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: 0,
        minPayoutProfit: dollars(0.01),
        minPayoutProfitPerCycle: dollars(0.01),
        minPayoutRequest: dollars(250),
        minTradingDays: 3,
        payoutBuffer: new PayoutBuffer(dollars(LOCK_OFFSET)),
        payoutFloorEffect: PayoutFloorEffect.LockAtPlanFloor,
        payoutProfitShare: profitShareMultiplier(2),
        payoutRequestCap: dollars(1250),
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(0.9) },
        ],
        profitTarget,
    };
}

function buildSelectFlexPlan(size: TradeifySelectSize): PlanInit {
    const profitTarget = dollars(size.accountSize * PROFIT_TARGET_RATIO);
    return {
        accountSize: size.accountSize,
        activationWindow: KEPT_PASS,
        bulkDiscount: { minAccounts: 5, percent: fraction(0.05) },
        consistency: new ConsistencyRule(ConsistencyScope.Eval, fraction(0.4)),
        contractLimits: SELECT_CONTRACT_LIMITS,
        drawdown: new EodTrailingDrawdown({ amount: size.maxDrawdown }),
        evalDailyLossLimit: { kind: DailyLossLimitKind.None },
        fees: {
            activation: dollars(0),
            monthlySubscription: dollars(0),
            oneTimeEval: dollars(size.evalCost),
            reset: dollars(size.resetFee),
        },
        fundedDrawdown: new EodTrailingDrawdown({
            amount: size.maxDrawdown,
            lock: {
                atProfit: dollars(size.maxDrawdown + LOCK_OFFSET),
                lockedThreshold: lockThresholdAt(LOCK_OFFSET),
            },
        }),
        id: {
            accountSize: 50_000,
            firm: FirmId.Tradeify,
            variant: TradeifyVariant.SelectFlex,
        },
        label: planLabel(size.accountSize, 'Select Flex'),
        maxConsecutiveIdleDays: INACTIVITY_CLOSURE_DAYS,
        maxFundedAccounts: NETHERLANDS_MAX_FUNDED_ACCOUNTS,
        minDaysAfterPassForPayout: 5,
        minPayoutProfit: dollars(0.01),
        minPayoutProfitPerCycle: dollars(0.01),
        minPayoutRequest: dollars(250),
        minQualifyingDayProfit: dollars(150),
        minTradingDays: 3,
        payoutBalanceShareCap: fraction(0.5),
        payoutFloorEffect: PayoutFloorEffect.LockAtPlanFloor,
        payoutProfitPool: PayoutProfitPool.AccountProfitAfterNewProfit,
        payoutRequestCap: dollars(2500),
        payoutTiers: [
            { thresholdProfit: dollars(0), traderShare: fraction(0.9) },
        ],
        profitTarget,
    };
}
