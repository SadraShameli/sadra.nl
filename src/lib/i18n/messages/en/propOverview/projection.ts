export const propOverviewProjectionMessages = {
    accounts:
        '{count, plural, one {{count, number} account} other {{count, number} accounts}} simulated',
    accountsCapped:
        '{simulated} of {requested} accounts simulated, the most this plan allows',
    breakEven: '{months, select, 1 {1 month} other {{months} months}}',
    breakEvenHeader: 'Break-even after',
    chartTitle: '{plan}: net per month',
    creditBasis: 'Counts only payouts you receive.',
    disclosure: {
        freshStart:
            'Starts with new accounts and your rulebook, not with your balances of today.',
        fromState:
            'Figures for the accounts you have now are under “Next payout”.',
        independent: 'Every account takes its own trades.',
        noCredit:
            'A payout that is still open at the end does not count, so this differs from “Expected net”.',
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
    medianPayouts: 'Payouts',
    medianSpend: 'Spend',
    noPlans: 'None of your plans can be calculated.',
    notHonoured: 'Not counted for {plan}',
    notReached: 'Not in this period',
    rulebookFailed: 'Not calculated: your {sources} could not be loaded.',
    rulebookPending: 'Calculated once your {sources} is loaded.',
    startBasis: 'Starts with new accounts',
    tradesPerDay:
        'Trades per day: {evalTrades} in the eval, {fundedTrades} when funded',
} as const;
