export const propOverviewFirmReturnsMessages = {
    accountsWithPayout: 'Accounts with a payout',
    coverage: {
        both: '{unresolved, plural, one {{unresolved, number} account with an old plan} other {{unresolved, number} accounts with an old plan}} and {ledgerOnly, plural, one {{ledgerOnly, number} account} other {{ledgerOnly, number} accounts}} without a plan are not fully counted.',
        ledgerOnly:
            '{count, plural, one {{count, number} account without a plan is} other {{count, number} accounts without a plan are}} not fully counted.',
        unresolved:
            '{count, plural, one {{count, number} account with an old plan is} other {{count, number} accounts with an old plan are}} not fully counted.',
    },
    coverageLabel: 'Not fully counted',
    emptyTitle: 'No fees or payouts yet',
    lastPayout: 'Last payout',
    verdict: {
        'beyond-noise': 'Really different',
        unknown: 'Too few results',
        'within-noise': 'Can be luck',
    },
    verdictHeader: 'Compared with other firms',
} as const;
