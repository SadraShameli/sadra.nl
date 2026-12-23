export const propOverviewFundedPayoutsMessages = {
    chartModeled: '# payouts per funded account, modeled',
    chartRealized: '# payouts per funded account, realized',
    differs:
        'Differs from the engine beyond noise: realized {realized} vs engine {modeled}.',
    distributionTitle: '{plan}: payout-count distribution',
    emptyTitle: 'No funded account yet',
    modeledPending:
        'The modeled payout-count distribution from the simulator is pending the engine cards.',
    modeledReady:
        "The modeled payout-count distribution is the engine's share of funded accounts by number of payouts within its funded horizon.",
    modeledShare: '{plan} (modeled share)',
    modeledUnavailable: 'Modeled distribution:',
    modeledValue: 'Modeled funded value',
    noModeled: 'Modeled distribution: the engine has none for this plan.',
    noRealized: 'Realized distribution: no fully observed funded account yet.',
    realizedValue: 'Realized funded value',
    tooYoung: 'Too young',
} as const;
