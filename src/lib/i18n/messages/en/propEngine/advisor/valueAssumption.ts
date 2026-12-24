export const propEngineAdvisorValueAssumptionMessages = {
    documentedRequest:
        "Documented request {request} from {source, select, rulebook {the rulebook's payout size} other {your payout request entry}}",
    documentedRequestRaised:
        "Documented request {request} from {source, select, rulebook {the rulebook's payout size} other {your payout request entry}}, raised from {requested} to the firm minimum",
    equalSessions:
        '{sessions, plural, one {# equal winning session} other {# equal winning sessions}}: {reasons}',
    firstPayoutTaken:
        'Assumes the first payout taken from the first-payout-eligible state: {debited} leaves the account and you receive {received}, balance after {balance}',
    horizon:
        'Expected cash from each state over {days} funded days, {trials} trials with seed {seed}, shown with its standard error; the eval stage is capped at {evalDays} days',
    oneTradePerSession:
        'One closed trade per session, each closed through the same day close as a simulated session; this is a stylised state, not a path at your rulebook sizing',
    rebuyLagMeasured: 'Rebuy lag between accounts measured at {days} days',
    rebuyLagZero: 'Rebuy lag between accounts assumed zero days',
    retainedCushion:
        'Retained cushion {cushion} kept after each payout, from {basis}',
    retainedCushionRaised:
        "Retained cushion {cushion} kept after each payout, from {basis}, raised to the plan's own floor from {requested}",
    sessionReason: {
        consistency:
            'the funded consistency rule needs at least {sessions} sessions so no day is above its best-day share',
        dayGate:
            "{sessions, plural, one {the plan's payout day gate needs # session} other {the plan's payout day gate needs # sessions}}",
        extra: '{sessions, plural, one {# more session was} other {# more sessions were}} needed because fewer could not pass every payout gate within {multiple}x the account size in profit',
    },
    settlement:
        'For the documented request the engine settles {debited} from the account and you receive {received}',
    sizingComparison:
        "At your funded sizing each session's {session} would need {wins, plural, one {# take-profit win} other {# take-profit wins}} of {takeProfit}, {isAboveCap, select, yes {above} other {within}} your cap of {tradesPerDay} trades per day, and the whole profit needs at least {days, plural, one {# trading day} other {# trading days}} at that cap",
    strategy:
        'Strategy from your rulebook: win rate {winrate}%, R:R {rr}, funded risk {risk} and take-profit {takeProfit} per trade, at most {tradesPerDay} trades per day',
    totalProfit:
        'Total profit {total}, {perSession} per session: the smallest total the search found that passes every payout gate and keeps the retained cushion after the request',
} as const;
