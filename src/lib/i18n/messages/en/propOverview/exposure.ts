export const propOverviewExposureMessages = {
    basis: {
        'documented-dollars': 'Documented dollars',
    },
    basisHeader: 'Basis',
    combinedCushion: 'Combined cushion',
    copyGroup: 'Copy group',
    emptyDescription: "Exposure compares each account's risk with its cushion.",
    emptyTitle: 'Enter balances to see your exposure',
    firstTradeRisk: 'First-trade risk',
    groupNote:
        'Treated as one correlated bet: {accounts} accounts copy the same trades, so up to {loss} of the {cushion} combined cushion can be lost in one day.{leftOut, plural, =0 {} one { {leftOut, number} member not included: {members}.} other { {leftOut, number} members not included: {members}.}}',
    groupsLabel: 'Exposure per copy group',
    maxLossBasis:
        'Maximum daily loss is the sum of the documented rungs for the day (a funded account risks its documented risk on each trade, an eval account its ladder rungs), capped by the cushion; first-trade risk is the first rung. Both are in dollars, not contracts.',
    notComputed:
        'Live accounts and accounts without a usable balance snapshot are not computed and are listed below with the reason.',
    shareBasis:
        'Share of cushion at risk is the maximum daily loss divided by the cushion; a copy group divides the combined loss by the combined cushion.',
} as const;
