export const nextSlotMessages = {
    capScopeUnverified:
        'it is not known how many accounts {firm} allows in total',
    cooldown: 'you have to wait at {firm} because you lost a live account',
    disclosure: {
        batchLoss:
            'The chance to lose your bankroll uses the average payout, so it is a bit too low.',
        ledgerOnly:
            '{count, plural, one {{count, number} account without a plan is} other {{count, number} accounts without a plan are}} not counted.',
        ledgerOnlyInCapacity:
            '{count, plural, one {{count, number} account without a plan counts} other {{count, number} accounts without a plan count}} for the accounts you trade a day, not for the limit of the firm.',
        noBankroll:
            'You have not filled in a bankroll, so it does not count here.',
        optimumBust:
            'The payout amount with the highest net can also lose more accounts. Look at both.',
        slotsUpperBound:
            'Accounts to buy is a maximum: evals that you still have can also become funded.',
        unsized:
            'Without an instrument and a stop, risks are not rounded to whole contracts.',
    },
    engineFailed: 'the calculation failed: {reason}',
    enginePending: 'the calculation is still running',
    firmPaused: 'you paused {firm} on {since}',
    firmRetired: 'you stopped with {firm} on {since}',
    liveExclusivity: 'you are live at {firm}, so you cannot buy evals there',
    liveTriggerDiscretionary:
        '{firm} can move an account to live at any time, so payouts can stop earlier',
    liveTriggerUnverified:
        'it is not known when {firm} moves an account to live, so payouts can stop earlier',
    noFreeSlot: 'you already have {used} of {cap} funded accounts',
    notRankable: 'not in the list: {reason}',
    unaffordable:
        'one attempt costs {cost}, more than your bankroll of {available}',
} as const;
