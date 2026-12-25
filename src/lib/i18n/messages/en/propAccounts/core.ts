export const bankrollTransferKindMessages = {
    deposit: 'Deposit',
    withdrawal: 'Withdrawal',
} as const;

export const bustCauseMessages = {
    'consistency-breach': 'Consistency rule',
    'daily-loss-limit': 'Daily loss limit',
    'firm-rule-violation': 'Another firm rule',
    inactivity: 'Not traded',
    'max-drawdown': 'Drawdown',
    unknown: 'Unknown',
} as const;

export const firmEngagementReasonMessages = {
    capacity: 'I have enough accounts',
    'live-cooldown': 'Waiting after going live',
    'low-expected-value': 'It earns too little',
    other: 'Other',
    'payout-issue': 'Payout problem',
    'rules-changed': 'Rules changed',
    'sent-live': 'Moved to live',
} as const;

export const firmEngagementStatusMessages = {
    active: 'Active',
    paused: 'Paused',
    retired: 'Stopped',
} as const;

export const firmMessages = {
    recordedAtLive:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} added as live',
    unlisted: 'Other firm',
} as const;

export const listMessages = {
    both: '{first} and {second}',
} as const;

export const reportedPayoutBasisMessages = {
    gross: 'Gross, before the profit split',
    net: 'Net, what you received',
} as const;

export const roundStatusMessages = {
    closed: 'Closed',
    open: 'Open',
} as const;

export const snapshotHintMessages = {
    balanceCents: 'As your firm shows it.',
    cumulativePayoutCents: 'What you received, after the split.',
    cycleBestDayProfitCents: 'For the consistency rule.',
    dashboardFloorCents:
        'At this balance the account is lost. If you fill it in, it is used instead of the highest balance.',
    evalBestDayProfitCents: 'For the consistency rule.',
    floorAtLastPayoutCents: 'Only if the limit changed because of the payout.',
    highestEodBalanceCents: 'Up to now.',
    highestIntradayBalanceCents: 'With open profit included.',
    ledgerOnlyDashboardFloor: 'At this balance the account is lost.',
} as const;

export const stageCountMessages = {
    eval: '{count} eval',
    funded: '{count} funded',
    live: '{count} live',
} as const;

export const storedAccountMessages = {
    corruptPersonalRules: 'Your own limits for this account are not valid',
    noPlanToResolve: 'This account has no plan',
    ownerRepair: 'Contact me and I will repair it. Nothing gets lost',
    unknownPersonalCushion:
        'your own limits of an account cannot be read, so the amount may be too high',
    unreadablePersonalRules:
        'Your own limits cannot be read, so there is no advice.',
} as const;

export const violationSourceMessages = {
    detected: 'Found in your journal',
    manual: 'Added by you',
} as const;

export const accountEventKindMessages = {
    'bust-reversed': 'Restored by the firm',
    busted: 'Lost',
    closed: 'Closed',
    'closed-inactivity': 'Closed because you did not trade',
    concluded: 'Finished',
    edited: 'Edited',
    'eval-passed': 'Eval passed',
    'funded-reset': 'Funded reset',
    'moved-live': 'Moved to live',
    purchased: 'Purchased',
    refunded: 'Refunded',
    reopened: 'Reopened',
    resumed: 'Resumed',
    suspended: 'Suspended',
} as const;

export const feeKindMessages = {
    activation: 'Activation',
    'eval-purchase': 'Eval bought',
    'funded-reset': 'Funded reset',
    other: 'Other',
    rebuy: 'Rebuy',
    refund: 'Refund',
    reset: 'Reset',
    subscription: 'Subscription',
} as const;

export const payoutStatusMessages = {
    cancelled: 'Payout canceled',
    denied: 'Payout denied',
    paid: 'Payout paid',
    requested: 'Payout requested',
} as const;

export const sampleLevelMessages = {
    adequate: 'Enough results',
    low: 'Few results',
    none: 'No results',
} as const;
