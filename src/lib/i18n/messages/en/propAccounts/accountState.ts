export const accountStateMessages = {
    alertPortfolio: 'Portfolio',
    exposureLiveNotModeled: 'sizing is not modeled yet for live accounts',
    firmCountUnknown: {
        'invalid-date':
            "a payout or live-move date at its firm is not a valid date, so the firm's payout count is unknown",
        'unreadable-account':
            "an account at its firm cannot be read, so the firm's payout count is unknown",
    },
    ledgerOnly: 'it is a ledger-only account with no state to reconstruct',
    noDashboardFloor:
        'The latest snapshot has no drawdown floor from the firm dashboard, so the cushion cannot be computed.',
    noSnapshot: 'it has no snapshot yet',
    reconstruction: {
        'eod-peak-required':
            'its EOD-trailing drawdown needs the highest EOD balance on the snapshot',
        'intraday-peak-required':
            'its intraday-trailing drawdown needs the highest intraday balance on the snapshot',
    },
    unresolvedPlan: 'its plan could not be resolved',
} as const;
