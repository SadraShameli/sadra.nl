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
    noCushionAfterPayout:
        'A payout is newer than the last snapshot, so the floor is unknown. Enter a new snapshot to see the cushion.',
    noDashboardFloor:
        'The latest snapshot has no drawdown floor from the firm dashboard, so the cushion cannot be computed.',
    noSnapshot: 'it has no snapshot yet',
    reconstruction: {
        'eod-peak-required':
            'its EOD-trailing drawdown needs the highest EOD balance on the snapshot',
        'intraday-peak-required':
            'its intraday-trailing drawdown needs the highest intraday balance on the snapshot',
        'new-snapshot-required':
            'a payout is newer than its last snapshot, so its floor is unknown: enter a new snapshot',
    },
    unreadablePersonalRules:
        'its saved caps and limits cannot be read, so a figure could break a limit you set',
    unresolvedPlan: 'its plan could not be resolved',
} as const;
