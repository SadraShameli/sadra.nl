export const propOverviewExposureMessages = {
    basis: {
        'documented-dollars': 'Your rules, in dollars',
    },
    basisHeader: 'Based on',
    combinedCushion: 'Cushion together',
    copyGroup: 'Copy group',
    emptyDescription: 'You see here how much you can lose in one day.',
    emptyTitle: 'Enter balances first',
    firstTradeRisk: 'First trade',
    groupNote:
        'These {accounts} accounts win and lose together, so you can lose {loss} of the {cushion} cushion in one day.{leftOut, plural, =0 {} one { {leftOut, number} account not included: {members}.} other { {leftOut, number} accounts not included: {members}.}}',
    groupsLabel: 'Per copy group',
    maxLossBasis:
        'The most you can lose in a day when you follow your rulebook and every trade loses.',
    notComputed:
        'Live accounts and accounts without a balance are listed below.',
    shareBasis:
        'The part of the cushion shows how close such a day brings you to losing the account.',
} as const;
