import { type AccountsText } from '~/lib/prop-accounts/core';

export enum AlertKind {
    BankrollLossRiskAboveThreshold = 'bankroll-loss-risk-above-threshold',
    BankrollLossRiskNotChecked = 'bankroll-loss-risk-not-checked',
    CalendarInactivity = 'calendar-inactivity',
    CapacityExceeded = 'capacity-exceeded',
    ConcentratedFirmProfit = 'concentrated-firm-profit',
    ConductPattern = 'conduct-pattern',
    ConsistencyBroken = 'consistency-broken',
    ConsistencyNearBreach = 'consistency-near-breach',
    CooldownActive = 'cooldown-active',
    DashboardFloorMismatch = 'dashboard-floor-mismatch',
    EvalDayCapNear = 'eval-day-cap-near',
    FirmPayoutTotalMismatch = 'firm-payout-total-mismatch',
    IdleSessionLimit = 'idle-session-limit',
    InvalidStoredDate = 'invalid-stored-date',
    LargeDayLoss = 'large-day-loss',
    LifetimeDollarCapNear = 'lifetime-dollar-cap-near',
    LifetimePayoutCountNear = 'lifetime-payout-count-near',
    LiveExclusivity = 'live-exclusivity',
    LiveTriggerNear = 'live-trigger-near',
    MixedStageCopyGroup = 'mixed-stage-copy-group',
    NearFloor = 'near-floor',
    PayoutCountMismatch = 'payout-count-mismatch',
    PayoutDollarMismatch = 'payout-dollar-mismatch',
    PayoutEligible = 'payout-eligible',
    PayoutReadyOpenRisk = 'payout-ready-open-risk',
    PayoutReadyWithdrawableDrop = 'payout-ready-withdrawable-drop',
    PlanRulesChanged = 'plan-rules-changed',
    PooledCapReached = 'pooled-cap-reached',
    RoundBudgetReached = 'round-budget-reached',
    StaleSnapshot = 'stale-snapshot',
    SubscriptionRenewalDue = 'subscription-renewal-due',
    TierChange = 'tier-change',
    UnresolvablePlan = 'unresolvable-plan',
    WeeklyReviewDue = 'weekly-review-due',
}

export function alertKindLabel(text: AccountsText, kind: AlertKind): string {
    return text.t(`alertKind.${kind}`);
}
