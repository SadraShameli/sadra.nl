export const propOverviewPayoutSizesMessages = {
    balance: {
        'above-cushion': 'Enough left',
        'low-balance': 'Little left',
        'no-snapshot': 'Balance not known',
    },
    balanceHeader: 'Left after the payout',
    byAccountSize: 'By account size',
    byBalance: 'By what was left',
    byFirm: 'By firm',
    byStage: 'By stage',
    copiesMerged:
        'Payouts of copied accounts count once, at their average, because they are the same trades. So the average is not the total divided by the number of payouts.',
    count: 'Number',
    counted:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}{copies, select, merged {, copies counted once} other {}}',
    emptyTitle: 'No payouts yet',
    grossOnly:
        '{count, plural, one {{count, number} payout is} other {{count, number} payouts are}} counted gross.',
    lowBalance:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}} left little in the account.',
    lowBalanceBasis:
        'This uses the last balance before each payout, so it can be wrong when that balance is old.',
    lowBalanceUnavailable:
        'Not checked yet whether enough was left in the account.',
    mean: 'Average',
    meanPayout: 'Average payout',
    meanRange:
        'Your long-term average payout is most likely between {lower} and {upper} (95% confidence).',
    median: 'Middle',
    medianPayout: 'Middle payout',
    netPayout: 'Payout',
    p10: 'Low (1 in 10 is lower)',
    p90: 'High (1 in 10 is higher)',
    quantiles:
        'Based on {count, plural, one {{count, number} payout} other {{count, number} payouts}}.',
    stageHeader: 'Stage',
} as const;
