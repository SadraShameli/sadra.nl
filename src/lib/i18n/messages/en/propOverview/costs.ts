export const propOverviewCostsMessages = {
    byAccountSize: 'Attempts and cost per attempt by account size',
    byFirm: 'Attempts and cost per attempt by firm',
    costPerFunded: 'Cost per funded account',
    decidedSpend: 'Spent on finished attempts',
    discount: 'Discount',
    discounts: 'Discounts per firm',
    excludedFeeRows:
        '{count, plural, one {{count, number} fee} other {{count, number} fees}} of accounts without a plan {count, plural, one {is} other {are}} not in this table.',
    feeKind: 'Type',
    feesChecked: 'Fees compared',
    impliedLeftOut:
        'Implied attempts of {firm} leave out {plans, plural, =0 {} one {{plans, number} plan without a list price} other {{plans, number} plans without a list price}}{accounts, plural, =0 {} other {{plans, plural, =0 {} other { and }}}}{accounts, plural, =0 {} one {{accounts, number} account without a plan} other {{accounts, number} accounts without a plan}}.',
    ledgerOnlySpend:
        '{amount} for {count, plural, one {{count, number} account} other {{count, number} accounts}} without a plan is only in the table per firm.',
    modeledCost: {
        failed: 'The expected cost is not available: {error}',
        none: 'Not possible: no simulated attempt passes',
        pending: 'The expected cost is being calculated.',
        ready: 'The expected cost comes from {trials} with your rulebook.',
    },
    modeledCostHeader: 'Expected per funded account',
    netSpend: 'Spend',
    netSpendByFirm: 'Spend per firm',
    netSpendByKind: 'Spend per type',
    noFee: 'No fees yet',
    openEvalAttempts: 'Evals still open',
    pendingAttribution: {
        'paid-on-or-after-open-attempt-start':
            'Fees of an eval that is still open count once it has ended.',
    },
    pendingSpend: 'Spent on evals still open',
    realizedCostHeader: 'Your own per funded account',
    realizedMinusModeled: 'Difference',
    retries: 'Resets and rebuys',
    unresolvedSpend:
        '{amount} for {count, plural, one {{count, number} account} other {{count, number} accounts}} with an old plan is in no plan row.',
} as const;
