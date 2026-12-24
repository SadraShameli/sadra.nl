export const propOverviewCostsMessages = {
    byAccountSize: 'Attempts and cost per attempt by account size',
    byFirm: 'Attempts and cost per attempt by firm',
    costPerFunded: 'Cost per funded account',
    decidedSpend: 'Decided spend',
    discount: 'Discount vs list price',
    discounts: 'Discounts captured by firm',
    excludedFeeRows:
        '{count, plural, one {{count, number} fee row} other {{count, number} fee rows}} of ledger-only and unmodeled accounts {count, plural, one {has} other {have}} no plan to price against and {count, plural, one {is} other {are}} not in this table.',
    feeKind: 'Fee kind',
    feesChecked: 'Fees checked',
    implied: {
        both: '{attempts} (leaves out {plans, plural, one {{plans, number} plan} other {{plans, number} plans}} without a list price and {accounts, plural, one {{accounts, number} account} other {{accounts, number} accounts}} without a plan)',
        noListPrice:
            '{attempts} (leaves out {plans, plural, one {{plans, number} plan} other {{plans, number} plans}} without a list price)',
        noPlan: '{attempts} (leaves out {accounts, plural, one {{accounts, number} account} other {{accounts, number} accounts}} without a plan)',
    },
    ledgerOnlySpend:
        '{amount} spent on {count, plural, one {{count, number} ledger-only account} other {{count, number} ledger-only accounts}} is in the firm table but in no plan row.',
    modeledCost: {
        failed: 'The modeled cost per funded account is not available: {error}',
        none: 'No modeled cost (the engine passes no attempt)',
        pending:
            'The modeled cost per funded account is pending the engine cards.',
        ready: "The modeled cost per funded account is the simulator's replacement-chain cost under your documented policy: fresh start, {trials}, with the engine's pass rate rather than yours.",
    },
    modeledCostHeader: 'Modeled cost per funded',
    netSpend: 'Net spend',
    netSpendByFirm: 'Net spend by firm',
    netSpendByKind: 'Net spend by fee kind',
    noFee: 'No fee recorded yet',
    openEvalAttempts: 'Open eval attempts',
    pendingAttribution: {
        'paid-on-or-after-open-attempt-start':
            'Fees paid on or after the start of an eval attempt that is still open are pending: they count toward cost per funded account once that attempt passes or fails.',
    },
    pendingSpend: 'Pending spend',
    realizedCostHeader: 'Realized cost per funded',
    realizedMinusModeled: 'Realized minus modeled',
    retries: 'Resets and rebuys',
    unresolvedSpend:
        '{amount} spent on {count, plural, one {{count, number} account} other {{count, number} accounts}} with a plan that is no longer modeled is in no plan row.',
} as const;
