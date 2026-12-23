export const propOverviewGapMessages = {
    boardsFailed:
        'The cushion and payout readiness boards could not be computed because your {sources} could not be loaded.',
    concentrationFailed:
        'Profit concentration could not be computed because your {sources} could not be loaded.',
    evSourcesFailed:
        'Where EV comes from could not be computed because your {sources} could not be loaded.',
    evSourcesStoredDate:
        'Where EV comes from could not be computed: {error} Fix the stored date listed in the alerts.',
    exposureFailed:
        'The exposure could not be computed because your {sources} could not be loaded.',
    fromStateFailed:
        'The from-state figures could not be computed because your {sources} could not be loaded.',
    fromStateStoredDate:
        'The from-state figures could not be computed: {error} Fix the stored date listed in the alerts.',
    ledgerFailed:
        'Spend, payouts, net and the ledger cards are not shown because your {sources} could not be loaded.',
    ledgerStoredDate:
        'The ledger cards could not be computed: {error} Fix the stored date listed in the alerts.',
    projectionFailed:
        'The fresh-start projection could not be computed because your {sources} could not be loaded.',
    projectionStoredDate:
        'The fresh-start projection could not be computed: {error} Fix the stored date listed in the alerts.',
    setupFailed:
        'The setup checklist could not be computed because your {sources} could not be loaded.',
    setupStoredDate:
        'The setup checklist could not be computed: {error} Fix the stored date listed in the alerts.',
    violationsFailed:
        'Rule violations could not be shown because your {sources} could not be loaded.',
} as const;
