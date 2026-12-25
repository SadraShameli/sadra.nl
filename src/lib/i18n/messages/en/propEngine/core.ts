export const propEngineCoreMessages = {
    consistency: {
        doublesTarget:
            'if broken, the target becomes more than twice your best day',
        failsOnNetLoss: 'no payout after a loss',
        inclusive: 'exactly this share is too much',
        qualified: '{share} ({qualifiers})',
    },
    fundedReset: {
        eligibility: {
            'no-payout-ever-requested': 'only before the first payout',
        },
        mechanics:
            'The account goes back to its starting balance the same day. The fee counts in the costs.',
        terms: '{label}: {fee} each, at most {max} per account, {eligibility}, within {days} days',
        termsWithMechanics: '{terms}. {mechanics}',
    },
    fundedStartTierContractLimit: 'the contract limit at the start',
    ladderIgnoredInput: {
        fundedPhase: 'this only looks at the eval',
        idleDays: 'this trades every day',
        maxAttempts: 'this counts attempts without a limit',
        ownLadder: 'this makes its own ladders',
        pathGranularity: 'this only counts won or lost',
        rebuyLag: 'this does not count the days between attempts',
    },
    payoutDayGate: {
        calendar:
            '{days} calendar days from first trade, restarting at each payout',
        calendarOfCycle:
            '{days} calendar days from first trade, and again from the first trade after each payout',
        calendarOfCyclePerCycle:
            '{days} calendar days from first trade, then {perCycle} from the first trade after each payout',
        calendarPerCycle:
            '{days} calendar days from first trade, then {perCycle} from each payout',
        qualifying:
            '{days, select, 0 {None} 1 {1 payout day} other {{days} payout days}}',
        qualifyingPerCycle:
            '{days, select, 0 {None for the first payout} 1 {1 payout day} other {{days} payout days}}, then {perCycle, select, 0 {none} other {{perCycle} per payout}}',
    },
    planAvailability: {
        'call-up-only': 'By invitation',
        discontinued: 'No longer sold',
        purchasable: 'For sale',
        'sale-unconfirmed': 'Not known whether it is sold',
    },
    roiBasis: {
        'annualised-on-cost': 'Return per year on eval cost',
        'total-on-cost': 'Return on cost',
    },
} as const;
