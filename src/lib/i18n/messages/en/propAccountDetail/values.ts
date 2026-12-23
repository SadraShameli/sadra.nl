export const accountDetailValuesMessages = {
    atRisk: {
        atLeast:
            'At risk if busted: at least {amount} (the retry fee; exact only at a fresh eval)',
        exact: 'At risk if busted: {amount}',
        freshWorthMore:
            'A fresh eval is worth more than this account net of the retry fee, so the bust cost is shown as {zero} (the unclamped figure is {amount}). {disclosure}',
        unavailable: 'At risk if busted is not available: {reason}',
    },
    estimatedHow: 'How this is estimated',
    evPerAttempt: {
        basisEngine: 'Funded value: engine.',
        basisFundedRealized: 'Funded value: realized, n = {n}.',
        basisPassModeled: 'Pass rate: modeled.',
        basisPassRealized: 'Pass rate: realized, n = {n}.',
        label: 'EV per attempt:',
        note: 'Per attempt, ignores time; not the ranking objective.',
        value: 'EV per attempt: {amount}',
    },
    figuresUnavailable:
        'The figures from this state cannot be computed: {reason}',
    firmCountUnknown:
        'The firm payout count is unknown, so no figures from this state are computed.',
    liveNotValued: 'A live account has no from-state value model.',
    missingAccount:
        'This account is not among the accounts that were loaded, so no figures from its state can be computed.',
    missingState: 'its state could not be built',
    mixedUsers:
        'The accounts belong to more than one user, so no values are shown.',
    nextAction: {
        basis: 'Basis: {basis}.',
        documentedRisk: 'Documented risk per trade: {risk}.',
        noSizing: 'The engine documents no sizing for this account.',
        reasonTitle: 'Why this action',
        request: 'Request {amount}; {cushion} stays in the account as cushion.',
        requestWithNet:
            'Request {amount}, you receive {net} after the split; {cushion} stays in the account as cushion.',
        sizingUnchanged:
            'Documented sizing is unchanged: {risk} risk per trade.',
        staleSnapshot: 'The latest snapshot ({date}) is out of date.',
        stopForToday: 'The documented day plan has no risk room left today.',
    },
    nextPayout: {
        averaged: 'Days are averaged over the trials that reached a payout.',
        breach: 'The first payout caused a breach: {share}.',
        days: '{days} calendar days',
        daysWithError: '{days} calendar days (SE {standardError})',
        eligibleNow:
            "By the engine's payout check on the latest snapshot, at the retained cushion and payout request of your rulebook or personal rules; {caveat}.",
        evidence: '{evidence}.',
        lost: 'Account lost before the first payout: {share}.',
        none: 'No next payout figure for this account.',
        notFunded: 'Not funded yet',
        soon: 'Soon',
        soonRule:
            'Marked soon when the first payout is expected within {days} calendar days and at least {share} of the simulated trials reach one.',
    },
    portfolioUnavailable:
        'Expected payouts and next actions are unavailable because your accounts, ledger or rulebook could not be loaded.',
    suspendedAction: 'Suspended: no sizing until the account is Active again',
    suspendedNotValued: 'A suspended account is neither sized nor valued.',
    unavailable: {
        'ledger-only':
            'Ledger only: the engine does not model this account, so it is not valued or sized.',
    },
} as const;
