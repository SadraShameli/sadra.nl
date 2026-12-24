export const propOverviewPayoutTimingMessages = {
    between: 'Between later payouts',
    days: '{value} days',
    emptyDescription:
        'Timing is measured from funded accounts that have been paid.',
    emptyTitle: 'No paid funded account to time yet',
    ended: '{count, plural, one {{count, number} funded account} other {{count, number} funded accounts}} ended without a payout, not in the mean',
    explanation:
        'Days from funded to the first payout, against days between later payouts, per plan. Accounts in one copy group bought on the same day count as one sample, at their average. Accounts that have not paid yet are left out of the first payout mean.',
    noSample: 'No paid payout on this plan to measure yet.',
    sample: '{error, select, none {} other {SE {error}, }}n = {n}',
    tableLabel: 'Payout timing per plan',
    toFirst: 'Funded to first payout',
    waiting:
        '{count, plural, one {{count, number} funded account has} other {{count, number} funded accounts have}} not paid yet (oldest {days, plural, one {{days, number} day} other {{days, number} days}}), not in the mean',
} as const;
