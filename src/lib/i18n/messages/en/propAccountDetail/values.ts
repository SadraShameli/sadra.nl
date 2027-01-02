export const accountDetailValuesMessages = {
    atRisk: {
        atLeast: 'Losing this account costs you at least {amount}',
        exact: 'Losing this account costs you {amount}',
        freshWorthMore:
            'A new eval is worth more than this account ({amount}), so losing it costs {zero}. {disclosure}',
        label: 'Cost if you lose it',
        unavailable: 'What you lose with the account is not known: {reason}',
    },
    endedNotValued:
        'A lost, closed or archived account has no value or next payout.',
    estimatedHow: 'How this is calculated',
    evPerAttempt: {
        basisEngine: 'Payouts: from the simulation.',
        basisFundedRealized: 'Payouts: from {n} of your own accounts.',
        basisPassModeled: 'Chance to pass the eval: from the simulation.',
        basisPassRealized:
            'Chance to pass the eval: from {n} of your own attempts.',
        note: 'Does not count how long an attempt takes.',
        value: 'Expected per attempt: {amount}',
    },
    figuresUnavailable: 'Not calculated: {reason}',
    firmCountUnknown:
        'Not calculated, because the payouts at this firm are not known.',
    liveNotValued: 'Not calculated for live accounts.',
    missingAccount: 'Not calculated, because this account was not loaded.',
    missingState: 'its balance does not fit the plan',
    mixedUsers: 'Not calculated.',
    nextAction: {
        basis: 'Based on: {basis}.',
        noSizing: 'Your rulebook has no risk for this account.',
        payoutAfterBalance: 'You had a payout after your last balance.',
        planRulesChanged:
            'The rules of the plan changed since you bought this account.',
        reasonTitle: 'Why',
        request: 'Ask for {amount}; at least {cushion} stays in the account.',
        requestWithNet:
            'Ask for {amount}, you receive {net}; at least {cushion} stays in the account.',
        sizingUnchanged: 'Your risk per trade stays {risk}.',
        staleSession:
            'Your last balance is from {date}. For {stage, select, live {a live account} other {an eval}} you need the balance of the last trading day.',
        staleSnapshot: 'Your last balance ({date}) is too old.',
        stopForToday: 'Your rules allow no more risk today.',
        trade: 'Trade with a risk of {risk}',
        tradeFirst: 'First trade with a risk of {risk}',
    },
    nextPayout: {
        about: 'About {days}',
        averaged: 'The average of the simulations with a payout.',
        breach: 'Chance that the payout itself costs you the account: {share}.',
        chance: '{share} chance, about {days}',
        days: '{days, select, 1 {1 day} other {{days} days}}',
        eligibleNow:
            'According to your latest balance and your rules; {caveat}.',
        evidence: '{evidence}.',
        lost: 'Chance to lose the account first: {share}.',
        margin: 'Margin of error of the days: {margin}.',
        newBalance: 'Enter balance first',
        none: 'Not calculated for this account.',
        notFunded: 'Not funded yet',
        share: '{share} chance.',
        soon: 'Soon',
        soonRule:
            '“Soon” means within {days} days, in at least {share} of the simulations.',
    },
    portfolioUnavailable:
        'Not calculated, because some of your data could not be loaded.',
    suspendedNotValued: 'Not calculated for suspended accounts.',
    unavailable: {
        'ledger-only': 'You only keep track of the money here.',
    },
} as const;
