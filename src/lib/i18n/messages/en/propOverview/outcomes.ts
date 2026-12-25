export const propOverviewOutcomesMessages = {
    fundedSurvival: 'Stays funded',
    instantFunded: 'No eval',
    ledgerOnly:
        '{count, plural, one {{count, number} account without a plan is} other {{count, number} accounts without a plan are}} not counted.',
    modeled: {
        failed: 'The expected figures are not available: {error}',
        pending: 'The expected figures are being calculated.',
        ready: 'The expected figures come from {trials} of {days} funded days, with your rulebook.',
    },
    modeledSessions: 'Expected days until funded',
    modeledSurvival: 'Expected to stay funded',
    open: 'Still open',
    openSurvivors:
        '{count, plural, one {{count, number} funded account is} other {{count, number} funded accounts are}} still open and {count, plural, one {counts} other {count}} as kept, so the real figure can become lower.',
    sessions: 'Days until funded',
    survivalBasis:
        'The expected figure looks {days} trading days ahead, your own counts every funded account, also new ones.',
    survivalOver: '{rate} over {days} trading days',
} as const;
