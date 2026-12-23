export const propEngineAdvisorCopySplitMessages = {
    afterTargetDayCap:
        'after-target day cap {amount} is a group total, so each account gets its share of it together with the risk in the eval; {fundedStop}, not the divided cap',
    cushionAtMinimum: 'retained cushion at the documented minimum',
    cushionRequest: 'retained cushion request {amount}',
    dayStop: {
        afterLosses: 'after {count} losses',
        afterTarget: 'after-target {amount}',
        dayGreen: 'day green',
        firstWin: 'first win',
        none: 'none',
    },
    evalStop: 'the eval phase uses the day stop entered ({stop})',
    fundedRiskFixed:
        'funded risk {amount} per account, the fixed funded amount, not divided by the split',
    fundedRiskGiven:
        'funded risk {amount} per account as given, not divided by the split',
    fundedStopDefault:
        'the funded phase uses the default rulebook funded stop ({stop}) per account',
    fundedStopOwn:
        'the funded phase uses your rulebook funded stop ({stop}) per account',
    fundedStrategy:
        'funded trades per day {trades} and reward multiple 1:{rr} follow the strategy entered, not the rulebook funded trades per day',
    lifetimeCapNotChecked:
        'lifetime payout cap triggers are not checked against the live help center',
    noPositionSizing:
        'no instrument and stop, so risk is not rounded to whole contracts',
    payout: '{request}, {cushion}',
    payoutRequest: 'payout request {amount}',
    payoutRequestNotSet: 'payout request not set',
    rebuyLagMeasured: 'rebuy lag {days} days, measured',
    rebuyLagZero: 'rebuy lag is assumed zero, which is optimistic',
    sameTrades:
        'the copies are engine copies that take identical trades, so they win and bust together: splitting does not diversify the group, it only changes the size of each account',
    strategy: 'win rate {winrate}% at 1:{rr}, {days} funded days',
} as const;
