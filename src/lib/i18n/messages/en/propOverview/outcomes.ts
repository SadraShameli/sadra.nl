export const propOverviewOutcomesMessages = {
    expected: 'Expected',
    fundedSurvival: 'Stays funded',
    info: 'How often you pass an eval and keep the funded account, next to what the simulation expects. Higher is better.',
    instantFunded: 'No eval',
    ledgerOnly:
        '{count, plural, one {{count, number} account without a plan is} other {{count, number} accounts without a plan are}} not counted.',
    modeled: {
        failed: 'The expected figures are not available: {error}',
        pending: 'The expected figures are being calculated.',
        ready: 'The expected figures come from {trials} of {days} funded days, with your rulebook.',
    },
    open: 'Still open',
    openSurvivors:
        '{count, plural, one {{count, number} funded account is} other {{count, number} funded accounts are}} still open and {count, plural, one {counts} other {count}} as kept, so the real figure can become lower.',
    sessions: 'Trading days until funded',
    survivalBasis:
        'The expected figure looks {days} trading days ahead, your own counts every funded account, also new ones.',
    survivalOver: '{rate} over {days} trading days',
} as const;
