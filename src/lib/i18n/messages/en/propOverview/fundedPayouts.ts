export const propOverviewFundedPayoutsMessages = {
    chartModeled: 'Payouts per funded account, expected',
    chartRealized: 'Payouts per funded account, your own',
    differs:
        'Really different from what was expected: {realized} instead of {modeled}.',
    distributionTitle: 'How many payouts to expect',
    emptyTitle: 'No funded account yet',
    modeledPending: 'The expected number of payouts is being calculated.',
    modeledReady: 'The expected number of payouts comes from the simulation.',
    modeledValue: 'Expected payouts',
    noRealized: 'Your own: no funded account is old enough yet.',
    ownCount:
        '{accounts, number} with {payouts, plural, =0 {none} one {1 payout} other {{payouts, number}{isLast, select, yes {+} other {}} payouts}}',
    realizedCounts: 'Your own accounts',
    realizedValue: 'Your own payouts',
    tooYoung: 'Accounts still too new',
    withoutPayout: 'Chance of no payout',
} as const;
