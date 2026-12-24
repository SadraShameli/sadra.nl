export const propOverviewOutcomesMessages = {
    fundedSurvival: 'Funded survival',
    instantFunded: 'Instant funded',
    ledgerOnly:
        '{count, plural, one {{count, number} ledger-only account is not counted here, since the engine does not model its plan} other {{count, number} ledger-only accounts are not counted here, since the engine does not model their plans}}.',
    modeled: {
        failed: 'The modeled pass rate and survival are not available: {error}',
        pending:
            'The modeled pass rate and survival are pending the engine cards.',
        ready: "The modeled pass rate and funded survival are the engine's under your documented policy: fresh start, {trials}, funded horizon {days} trading days.",
    },
    modeledSessions: 'Modeled sessions to funded',
    modeledSurvival: 'Modeled funded survival',
    open: 'Still open',
    openSurvivors:
        'Funded survival counts every account that reached funded; {count, plural, one {{count, number} still open is counted as a survivor, so the rate is an upper bound until it closes} other {{count, number} still open are counted as survivors, so the rate is an upper bound until they close}}.',
    sessions: 'Sessions to funded',
    survivalBasis:
        'The modeled survival is over {days} trading days, but the realized survival is not horizon-matched: it counts every account that reached funded at any age, with open ones as survivors, so a young funded account lifts it.',
    survivalOver: '{rate} over {days} trading days',
} as const;
