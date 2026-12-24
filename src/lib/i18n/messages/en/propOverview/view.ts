export const propOverviewViewMessages = {
    externalFirmsConsequence:
        'Accounts at a firm you added show it as an unlisted firm in the cards below until your firms load.',
    ledgerFailedTitle: 'The ledger cards are not shown',
    loadFailedTitle: 'Your {source} could not be loaded',
    loading: {
        alerts: 'Loading the alerts',
        concentration: 'Loading the profit concentration',
        cushion: 'Loading the cushion board',
        evSources: 'Loading where EV comes from',
        exposure: 'Loading the exposure',
        ledger: 'Loading the ledger cards',
        nextPayout: "Loading the figures from each account's own state",
        projection: 'Loading the fresh-start projection',
        readiness: 'Loading the payout readiness board',
        violations: 'Loading your rule violations',
    },
    repairRulebook: 'Repair the rulebook',
    staleMessage: '{error} The figures below use the last loaded {source}.',
    staleTitle: 'Your {source} could not be refreshed',
} as const;
