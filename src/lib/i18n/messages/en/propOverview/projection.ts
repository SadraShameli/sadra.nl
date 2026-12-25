export const propOverviewProjectionMessages = {
    accounts: '{count, number}',
    accountsCapped: '{simulated} of {requested} (limit of the plan)',
    breakEven: '{months, select, 1 {1 month} other {{months} months}}',
    breakEvenHeader: 'Break-even after',
    chartTitle: 'Net per month',
    creditBasis: 'Counts only payouts you receive.',
    disclosure: {
        fromState:
            'Figures for the accounts you have now are under “Next payout”.',
        independent: 'Every account takes its own trades.',
        noInstrument:
            'Without an instrument and a stop, risks are not rounded to whole contracts.',
    },
    emptyTitle: 'No accounts with a plan yet',
    everPositive: 'Chance to break even',
    failed: 'This could not be calculated: {error}',
    finalNegative: 'Chance of a loss',
    finalNetMedian: 'Net at the end',
    finalNetP10: 'Bad case',
    finalNetP90: 'Good case',
    horizon: '{days} trading days',
    info: 'What new accounts could bring in, traded by your rulebook. A good plan ends well above $0, with a small chance of a loss.',
    lessExact: 'With an intraday trailing drawdown this chart is less exact.',
    medianPayouts: 'Payouts',
    medianSpend: 'Spend',
    noPlans: 'None of your plans can be calculated.',
    notReached: 'Not in this period',
    rulebookFailed: 'Not calculated: your {sources} could not be loaded.',
    rulebookPending: 'Calculated once your {sources} is loaded.',
    startBasis: 'Starts with new accounts',
    tradesPerDay:
        'Trades per day: {evalTrades} in the eval, {fundedTrades} when funded',
} as const;
