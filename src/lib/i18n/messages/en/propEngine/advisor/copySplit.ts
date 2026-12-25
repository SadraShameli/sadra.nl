export const propEngineAdvisorCopySplitMessages = {
    afterTargetDayCap:
        'you stop for the day at {amount} for all accounts together in the eval; {fundedStop}',
    cushionAtMinimum: 'the standard cushion stays in the account',
    cushionRequest: '{amount} stays in the account',
    dayStop: {
        afterLosses: 'after {count, select, 1 {1 loss} other {{count} losses}}',
        afterTarget: 'at a profit of {amount}',
        dayGreen: 'once the day is in profit',
        firstWin: 'after the first win',
        none: 'never',
    },
    evalStop: 'in the eval you stop for the day: {stop}',
    fundedRiskFixed: 'when funded you risk {amount} on every account',
    fundedRiskGiven: 'when funded you risk {amount} on every account',
    fundedStopDefault:
        'when funded you stop for the day: {stop} (standard rules)',
    fundedStopOwn: 'when funded you stop for the day: {stop} (from the rules)',
    fundedStrategy:
        'when funded {trades, select, 1 {1 trade} other {{trades} trades}} a day at {rr}:1',
    lifetimeCapNotChecked: 'the limit on payouts in total is not checked',
    noPositionSizing: 'risks are not rounded to whole contracts',
    payout: '{request}, {cushion}',
    payoutRequest: 'payouts of {amount}',
    payoutRequestNotSet: 'no payout amount chosen',
    rebuyLagMeasured:
        'a new account after {days, select, 1 {1 day} other {{days} days}}',
    rebuyLagZero: 'a new account on the same day',
    sameTrades:
        'all accounts take the same trades, so they win and lose together',
    strategy: 'win rate {winrate}% at {rr}:1, {days} funded days',
} as const;
