export const propOverviewProjectionMessages = {
    accounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} simulated',
    accountsCapped:
        '{simulated} of {requested} active accounts simulated (the plan allows at most {simulated} funded accounts)',
    breakEven: '{months} months (median of the trials that get there)',
    breakEvenHeader: 'Break-even month',
    chartTitle: '{plan}: net cash by month, P10 to P90 band and median',
    creditBasis:
        'Cash only: no end-of-horizon credit is booked, unlike the expected monthly net.',
    disclosure: {
        freshStart:
            'Each plan is simulated as a fresh start from a new purchase of every active account on it, under your documented policy, not from your current balances.',
        fromState:
            'The from-state figures for the accounts you hold are on the Next payout card and are never merged into this fresh-start band.',
        independent:
            'Accounts on a plan are simulated independently, up to the number of funded accounts the plan allows.',
        noCredit:
            'The timeline books no end-of-horizon credit, while the expected monthly net on the Expected net card includes one capped payout request for each surviving account, so the two are different figures and are not comparable.',
        noInstrument:
            'No instrument or stop is set, so risk runs as dollars, not whole contracts; with a stop the documented funded risk would be placed in whole contracts, possibly below the documented risk or refused.',
    },
    emptyTitle: 'No modeled plan to project yet',
    everPositive: 'Chance of ever being cash-positive',
    failed: 'The projection could not be computed: {error}',
    finalNegative: 'Chance the final net is negative',
    finalNetMedian: 'Final net, median',
    finalNetP10: 'Final net, P10',
    finalNetP90: 'Final net, P90',
    horizon: '{days} trading days',
    medianPayouts: 'Median payouts',
    medianSpend: 'Median spend',
    noPlans:
        'No plan you hold has an active account the engine models, so there is no projection to compute.',
    notHonoured: 'Policy fields the timeline does not honour for {plan}',
    notReached: 'Not reached within the horizon',
    rulebookFailed:
        'The projection could not be computed because your {sources} could not be loaded.',
    rulebookPending: 'The projection waits for your {sources} to load.',
    startBasis:
        'Fresh start from a new purchase of every account, not your current balances',
    tradesPerDay:
        'Trades per day: {evalTrades} in the eval phase, {fundedTrades} in the funded phase',
} as const;
