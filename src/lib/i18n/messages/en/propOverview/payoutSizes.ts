export const propOverviewPayoutSizesMessages = {
    balance: {
        'above-cushion': 'Above the retained cushion',
        'low-balance': 'Low balance at payout',
        'no-snapshot': 'No snapshot on or before the payout',
    },
    balanceHeader: 'Balance at payout',
    bucketWidth: 'Bucket width {width}',
    byAccountSize: 'By account size',
    byBalance: 'By balance at payout',
    byFirm: 'By firm',
    byStage: 'By stage at payout',
    count: 'Count',
    emptyTitle: 'No paid payout yet',
    grossOnly:
        '{count, plural, one {{count, number} payout has} other {{count, number} payouts have}} no net amount, so its gross is counted.',
    lowBalance:
        '{count, plural, one {{count, number} payout left} other {{count, number} payouts left}} the account close to its retained cushion at the time it was paid.',
    lowBalanceBasis:
        'Low-balance monitoring compares each payout to the latest snapshot on or before the payout date, not the balance on the day the payout was paid, so a payout made long after its last earlier snapshot can be misclassified. A payout that left the account after that snapshot (on its approval date, or its request date when no approval is recorded) is first taken off its balance at the gross amount; the floor is the one in the snapshot.',
    lowBalanceUnavailable:
        'Low-balance monitoring against the retained cushion is not wired to a stored account balance yet, so no payout is ever flagged here; a clean result is not verified.',
    mean: 'Mean',
    meanPayout: 'Mean payout',
    median: 'Median',
    medianPayout: 'Median payout',
    netPayout: 'Net payout',
    p10: 'p10',
    p90: 'p90',
    quantiles:
        'The median, p10 and p90 are sample quantiles over {count, plural, one {{count, number} payout} other {{count, number} payouts}}; unlike the mean above, they carry no confidence interval.',
    stageHeader: 'Stage at payout',
} as const;
