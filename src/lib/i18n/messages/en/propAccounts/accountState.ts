export const accountStateMessages = {
    accountRestarted:
        'the account changed stage or was reset after the last balance, so add a new balance',
    alertPortfolio: 'Portfolio',
    exposureLiveNotModeled: 'not calculated for live accounts',
    firmCountUnknown: {
        'invalid-date':
            'a date at this firm is wrong, so the number of payouts is unknown',
        'unreadable-account':
            'an account at this firm cannot be read, so the number of payouts is unknown',
    },
    ledgerOnly: 'you only keep track of the money here',
    noCushionAfterPayout:
        'You had a payout after the last balance. Enter a new balance to see the cushion.',
    noDashboardFloor:
        'Enter the drawdown limit that your firm shows to see the cushion.',
    noSnapshot: 'it has no balance yet',
    reconstruction: {
        'eod-peak-required':
            'the highest balance at the end of a day is missing',
        'intraday-peak-required': 'the highest balance during a day is missing',
        'new-snapshot-required':
            'you had a payout after the last balance, so enter a new balance',
    },
    rulesChanged: 'the rules of the plan changed, so check those first',
    unreadablePersonalRules: 'your own limits cannot be read',
    unresolvedPlan: 'its plan was not found',
} as const;
