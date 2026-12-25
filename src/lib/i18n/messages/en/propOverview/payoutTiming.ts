export const propOverviewPayoutTimingMessages = {
    between: 'Between later payouts',
    days: '{value} days',
    emptyDescription:
        'You see here how long it takes until a funded account pays out.',
    emptyTitle: 'No payouts yet',
    ended: '{count, plural, one {{count, number} funded account} other {{count, number} funded accounts}} ended without a payout',
    explanation:
        'Days until the first payout and between later ones. Accounts without a payout are not in the average.',
    noSample: 'No payout on this plan yet.',
    sample: '{error, select, none {} other {± {error}, }}from {n}',
    tableLabel: 'Days per plan',
    toFirst: 'Until the first payout',
    waiting:
        '{count, plural, one {{count, number} funded account has} other {{count, number} funded accounts have}} no payout yet (the oldest is {days, plural, one {{days, number} day} other {{days, number} days}} old)',
} as const;
