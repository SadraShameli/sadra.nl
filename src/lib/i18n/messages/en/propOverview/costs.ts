export const propOverviewCostsMessages = {
    attempts: 'Attempts passed or lost',
    byAccountSize: 'Attempts and cost per attempt by account size',
    costPerFunded: 'Cost per funded account',
    decidedSpend: 'Spent on attempts passed or lost',
    discount: 'Discount',
    excludedFeeRows:
        '{count, plural, one {{count, number} fee} other {{count, number} fees}} of accounts without a plan {count, plural, one {is} other {are}} not in this table.',
    impliedLeftOut:
        'Implied attempts of {firm} leave out {plans, plural, =0 {} one {{plans, number} plan without a list price} other {{plans, number} plans without a list price}}{accounts, plural, =0 {} other {{plans, plural, =0 {} other { and }}}}{accounts, plural, =0 {} one {{accounts, number} account without a plan} other {{accounts, number} accounts without a plan}}.',
    info: 'What you spent until an account was funded, next to what the simulation expects. Lower is better.',
    ledgerOnlySpend:
        '{amount} for {count, plural, one {{count, number} account} other {{count, number} accounts}} without a plan is only in the table per firm.',
    modeledCost: {
        failed: 'The expected cost is not available: {error}',
        none: 'Not possible: no simulated attempt passes',
        pending: 'The expected cost is being calculated.',
        ready: 'The expected cost comes from {trials} with your rulebook.',
    },
    modeledCostHeader: 'Expected',
    netSpendByKind: 'Spend per type',
    noDiscount: 'No discount found.',
    noFee: 'No fees yet',
    openEvalAttempts: 'Evals still open',
    pendingSpend: 'Spent on evals still open',
    realizedCostHeader: 'Your own',
    realizedMinusModeled: 'Difference',
    retries: 'Resets and rebuys',
    unresolvedSpend:
        '{amount} for {count, plural, one {{count, number} account} other {{count, number} accounts}} with an old plan is in no plan row.',
} as const;
