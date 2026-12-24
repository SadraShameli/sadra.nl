export const propOverviewFirmReturnsMessages = {
    accountsWithPayout: 'Accounts with a payout',
    coverage: {
        both: '{unresolved, plural, one {{unresolved, number} account with a plan that is no longer modeled} other {{unresolved, number} accounts with a plan that is no longer modeled}} and {ledgerOnly, plural, one {{ledgerOnly, number} ledger-only account} other {{ledgerOnly, number} ledger-only accounts}} have no timeline in this firm row.',
        ledgerOnly:
            '{count, plural, one {{count, number} ledger-only account has} other {{count, number} ledger-only accounts have}} no timeline in this firm row.',
        unresolved:
            '{count, plural, one {{count, number} account with a plan that is no longer modeled has} other {{count, number} accounts with a plan that is no longer modeled have}} no timeline in this firm row.',
    },
    coverageLabel: 'Firm coverage',
    emptyTitle: 'No firm with a fee or payout recorded yet',
    lastPayout: 'Last payout',
    verdict: {
        'beyond-noise': 'Beyond noise (differs from the other firms)',
        unknown: 'Unknown (not enough data)',
        'within-noise': 'Within noise',
    },
    verdictHeader: 'Noise verdict',
} as const;
