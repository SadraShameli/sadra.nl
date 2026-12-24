export const accountDetailAdviceValueMessages = {
    boundary: 'Assumption: {assumption}.',
    boundaryContinues:
        "The documented rule keeps trading after a loss, and the rest of today's rungs are not in the after-loss value. Each later rung is priced as reached after the earlier rungs lost.",
    candidateBasis:
        'includes the end-of-horizon credit, net of the expected duration charge',
    contracts:
        '{count, plural, one {{count, number} contract} other {{count, number} contracts}}',
    creditOrder:
        'The order depends on the end-of-horizon credit: without the credit, {risk} would come first.',
    evalCandidatesNote:
        'Eval sizing is the maximum allowed risk under a daily cap, for speed to funded. This table values one trade at smaller sizes; it is not a smaller eval size to take.',
    limits: {
        applied: 'Personal limits applied: {limits}.',
        dailyLossLimit: 'daily loss limit {amount}',
        dailyProfitCap: 'daily profit cap {amount}',
        fundedDay: 'The funded day follows the documented rule.',
        riskPerTrade: 'max risk per trade {amount}',
        tradesPerDay: 'max {count} trades per day',
    },
    liveTransferUnknownPlan:
        'Live transfer: a hazard is entered in your rulebook, but the plan for these runs could not be identified, so this note cannot say whether it was priced.',
    noLiveValue: 'Value views are not modeled for a live account.',
    requestNowTransfer:
        "The request-now figure prices the requested payout's own transfer chance at this hazard.",
    runBasis:
        'Value runs: {trials} trials, seed {seed}, {horizon}-day funded horizon, {evalDays}-day eval limit; rebuy lag {lag, select, measured {measured at {days} days} other {assumed zero (optimistic)}}; commission {commission} per round trip.',
    sentLiveContinuing: 'Continuing: {share}',
    sentLiveRequestNow: 'Request now: {share}',
    valueBasis:
        'Expected cash from the account as it stands, credit-free: the end-of-horizon credit is left out.',
} as const;
