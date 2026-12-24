export const bankrollTransferKindMessages = {
    deposit: 'Deposit',
    withdrawal: 'Personal withdrawal',
} as const;

export const bustCauseMessages = {
    'consistency-breach': 'Consistency rule',
    'daily-loss-limit': 'Daily loss limit',
    'firm-rule-violation': 'Another firm rule',
    inactivity: 'Inactivity',
    'max-drawdown': 'Maximum drawdown',
    unknown: 'Unknown',
} as const;

export const firmEngagementReasonMessages = {
    capacity: 'At your account capacity',
    'live-cooldown': 'Cooling off after a live transfer',
    'low-expected-value': 'Low expected value',
    other: 'Other',
    'payout-issue': 'Payout problem',
    'rules-changed': 'Rules changed',
    'sent-live': 'Sent live',
} as const;

export const firmEngagementStatusMessages = {
    active: 'Active',
    paused: 'Paused',
    retired: 'Retired',
} as const;

export const firmMessages = {
    recordedAtLive:
        'includes {count, plural, one {{count, number} account} other {{count, number} accounts}} recorded straight at Live',
    unlisted: 'Unlisted firm',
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
    balanceCents:
        'As the firm dashboard shows it, in this account’s dashboard convention.',
    cumulativePayoutCents:
        'What you were paid, after the profit split, not the gross amount debited.',
    cycleBestDayProfitCents:
        'For consistency rules in the current payout cycle.',
    dashboardFloorCents:
        'The max loss level the firm dashboard shows. When you enter it, it decides the floor instead of the peak.',
    evalBestDayProfitCents: 'For evaluation consistency rules.',
    floorAtLastPayoutCents:
        'Settles where the floor locked if the plan locks it on a payout.',
    highestEodBalanceCents: 'The highest end-of-day balance so far.',
    highestIntradayBalanceCents:
        'The highest balance reached during any session, including open profit.',
    ledgerOnlyDashboardFloor:
        'The max loss level the firm dashboard shows, stored as you enter it.',
} as const;

export const stageCountMessages = {
    eval: '{count} Evaluation',
    funded: '{count} Funded',
    live: '{count} Live',
} as const;

export const storedAccountMessages = {
    corruptPersonalRules:
        'The stored personal rules of this account are not valid',
    noPlanToResolve: 'This ledger-only account has no plan to resolve',
    ownerRepair:
        'Ask the site owner to repair the stored data, which loses nothing',
    unknownPersonalCushion:
        'the rulebook cushion is used where the saved limits of an account cannot be read, so the withdrawable may be too high',
    unreadablePersonalRules:
        'Its saved caps and limits cannot be read, so it is not sized: the size could break a limit you set.',
} as const;

export const violationSourceMessages = {
    detected: 'Detected from your journal',
    manual: 'Logged by you',
} as const;

export const accountEventKindMessages = {
    'bust-reversed': 'Bust reversed',
    busted: 'Busted',
    closed: 'Closed',
    'closed-inactivity': 'Closed for inactivity',
    concluded: 'Concluded',
    edited: 'Edited',
    'eval-passed': 'Eval passed',
    'funded-reset': 'Funded reset',
    'moved-live': 'Moved live',
    purchased: 'Purchased',
    refunded: 'Refunded',
    reopened: 'Reopened',
    resumed: 'Resumed',
    suspended: 'Suspended',
} as const;

export const feeKindMessages = {
    activation: 'Activation fee',
    'eval-purchase': 'Evaluation purchase',
    'funded-reset': 'Funded reset',
    other: 'Other fee',
    rebuy: 'Rebuy',
    refund: 'Refund',
    reset: 'Reset',
    subscription: 'Subscription',
} as const;

export const payoutStatusMessages = {
    cancelled: 'Payout cancelled',
    denied: 'Payout denied',
    paid: 'Payout paid',
    requested: 'Payout requested',
} as const;

export const sampleLevelMessages = {
    adequate: 'Adequate sample',
    low: 'Low sample',
    none: 'No sample',
} as const;
