export const propOverviewFundedPayoutsMessages = {
    chartModeled: 'Payouts per funded account, expected',
    chartRealized: 'Payouts per funded account, your own',
    differs:
        'Really different from what was expected: {realized} instead of {modeled}.',
    distributionTitle: '{plan}: number of payouts',
    emptyTitle: 'No funded account yet',
    modeledPending: 'The expected number of payouts is being calculated.',
    modeledReady: 'The expected number of payouts comes from the simulation.',
    modeledShare: '{plan} (expected)',
    modeledUnavailable: 'Expected:',
    modeledValue: 'Expected payouts',
    noModeled: 'Expected: not available for this plan.',
    noRealized: 'Your own: no funded account is old enough yet.',
    realizedValue: 'Your own payouts',
    tooYoung: 'Not old enough',
} as const;
