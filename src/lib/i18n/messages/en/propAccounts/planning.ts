export const nextSlotMessages = {
    capScopeUnverified:
        "{firm}'s account cap scope is not verified, so its free slots cannot be trusted",
    cooldown:
        '{firm} is in its verified cooldown after a live bust, so new purchases are blocked',
    disclosure: {
        batchLoss:
            'The batch loss risk draws the number of payouts per funded account from the simulated spread but takes every payout at the average payout size, so it ignores the spread of payout sizes and is optimistic.',
        ledgerOnly:
            '{count, plural, one {{count, number} ledger-only account is} other {{count, number} ledger-only accounts are}} not in the slots in use.',
        ledgerOnlyInCapacity:
            '{count, plural, one {{count, number} ledger-only account counts in your capacity because it still has} other {{count, number} ledger-only accounts count in your capacity because they still have}} to be managed, but not in the slots in use.',
        noBankroll:
            'No bankroll deposits are recorded, so affordability and the batch loss risk are not applied.',
        optimumBust:
            'The payout-size optimum maximises the expected monthly net and can carry a high chance of losing the funded account; read its funded bust figure, a share of all simulated attempts including those that never pass the evaluation, before using its request size.',
        slotsUpperBound:
            "Slots to fill is an upper bound: it fills slots from the top of the ranking and counts only funded accounts, so evaluations in progress that pass will take funded slots too. Spreading purchases across firms limits your exposure to one firm's rule changes, bans and payout delays.",
        unsized:
            'The documented runs use no instrument or stop, so they are unsized (no whole-contract rounding and no contract cap) and optimistic.',
    },
    engineFailed: 'the engine run failed: {reason}',
    enginePending: 'the engine run is still in progress',
    firmPaused: 'you marked {firm} Paused on {since}',
    firmRetired: 'you marked {firm} Retired on {since}',
    liveExclusivity:
        "a live account at {firm} is active and the firm's verified rule blocks new evaluation purchases",
    liveTriggerDiscretionary:
        '{firm} may move an account live at its discretion, so payouts can stop at any time and the figures are optimistic',
    liveTriggerUnverified:
        "live trigger unverified: {firm}'s live transition triggers are not confirmed, so payouts may stop sooner than modeled and the figures are optimistic",
    noFreeSlot: 'no free funded slot: {used} of {cap} in use',
    notRankable: 'not rankable: {reason}',
    unaffordable:
        'the attempt cost {cost} is above your available bankroll {available}',
} as const;
