export const accountDetailAdviceValueMessages = {
    boundary: '{assumption}.',
    boundaryContinues:
        'You go on after a loss, but the value after a loss does not count the other trades of today.',
    candidateBasis: 'with the last open payout and the time it takes',
    contracts:
        '{count, plural, one {{count, number} contract} other {{count, number} contracts}}',
    creditOrder: 'Counting only what you receive, {risk} would come first.',
    evalCandidatesNote:
        'In an eval you take the largest risk the plan allows. This table is no advice to take less.',
    limits: {
        applied: 'Your own limits are used: {limits}.',
        dailyLossLimit: '{amount} loss per day',
        dailyProfitCap: '{amount} profit per day',
        fundedDay: 'Your rulebook decides when to stop for the day.',
        riskPerTrade: '{amount} per trade',
        tradesPerDay:
            '{count, select, 1 {1 trade} other {{count} trades}} per day',
    },
    liveTransferUnknownPlan:
        'It is not known whether the chance to go live counts here.',
    noLiveValue: 'Not calculated for live accounts.',
    requestNowTransfer:
        'Asking now also counts the chance that this payout moves you to live.',
    runBasis:
        '{trials} simulations (number {seed}) of {horizon} funded days and up to {evalDays} eval days; {lag, select, measured {{days} days until a new account} other {a new account on the same day}}; commission {commission} per trade.',
    sentLiveContinuing: 'Keep trading: {share}',
    sentLiveRequestNow: 'Ask for it now: {share}',
    valueBasis:
        'What you can expect to receive from this account as it is now.',
} as const;
