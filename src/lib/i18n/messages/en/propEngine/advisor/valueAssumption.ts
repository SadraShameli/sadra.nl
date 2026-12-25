export const propEngineAdvisorValueAssumptionMessages = {
    documentedRequest:
        'Payouts of {request} ({source, select, rulebook {from your rulebook} other {as you filled in}})',
    documentedRequestRaised:
        'Payouts of {request}, the minimum of the firm, instead of {requested} ({source, select, rulebook {from your rulebook} other {as you filled in}})',
    equalSessions:
        '{sessions, plural, one {# day with the same profit} other {# days with the same profit}}: {reasons}',
    firstPayoutTaken:
        'After the first payout: {debited} leaves the account, you receive {received} and {balance} is left',
    horizon:
        '{trials} simulations (number {seed}) of {days} funded days and up to {evalDays} eval days',
    oneTradePerSession: 'One trade per day until the first payout',
    rebuyLagMeasured:
        'A new account after {days, select, 1 {1 day} other {{days} days}}',
    rebuyLagZero: 'A new account on the same day',
    retainedCushion: '{cushion} stays in the account after a payout ({basis})',
    retainedCushionRaised:
        '{cushion} stays in the account after a payout ({basis}), because the plan asks for more than {requested}',
    sessionReason: {
        consistency: 'the consistency rule asks for at least {sessions} days',
        dayGate:
            '{sessions, plural, one {the plan asks for # day before a payout} other {the plan asks for # days before a payout}}',
        extra: '{sessions, plural, one {# more day} other {# more days}} to stay below {multiple}× the account size',
    },
    settlement: '{debited} leaves the account and you receive {received}',
    sizingComparison:
        '{session} per day is {wins, plural, one {# win} other {# wins}} of {takeProfit}, {isAboveCap, select, yes {more than} other {within}} your {tradesPerDay, select, 1 {1 trade} other {{tradesPerDay} trades}} a day; the whole profit takes at least {days, plural, one {# day} other {# days}}',
    strategy:
        'Your rulebook: win rate {winrate}%, {rr}, risk {risk} and take profit {takeProfit} per trade, up to {tradesPerDay, select, 1 {1 trade} other {{tradesPerDay} trades}} a day',
    totalProfit:
        '{total} profit, {perSession} per day: the least you need for a payout',
} as const;
