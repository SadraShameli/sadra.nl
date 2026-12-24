export const propEngineCoreMessages = {
    consistency: {
        doublesTarget: 'raises the goal above 2x the best day on violation',
        failsOnNetLoss: 'fails on a net-losing cycle',
        inclusive: 'inclusive',
        qualified: '{share} ({qualifiers})',
    },
    fundedReset: {
        eligibility: {
            'no-payout-ever-requested':
                'only while the account never requested a payout',
        },
        mechanics:
            'When taken, every breach that allows it (not an inactivity closure) is reset the same day to the starting balance, drawdown and trading days, and the fee counts toward net, total cost and cost per funded account. A reset account that then survives counts as surviving; funded bust counts only a breach that could not be reset.',
        terms: '{label}: {fee} each, up to {max} per account, {eligibility}, within {days} calendar days of a breach',
        termsWithMechanics: '{terms}. {mechanics}',
    },
    fundedStartTierContractLimit: 'the funded contract limit at the start tier',
    ladderIgnoredInput: {
        fundedPhase: 'scores the evaluation only, not the funded phase',
        idleDays: 'trades every day and does not model idle days',
        maxAttempts:
            'prices unlimited retries into the cost per funded account',
        ownLadder: 'builds its own eval ladders from the rung grid',
        pathGranularity: 'resolves each trade with a single win/loss draw',
        rebuyLag:
            'does not model the days an account slot sits empty between attempts',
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
        qualifying: '{days} qualifying days',
        qualifyingPerCycle:
            '{days} qualifying days, then {perCycle} per payout cycle',
    },
    planAvailability: {
        'call-up-only': 'call-up only',
        discontinued: 'no longer sold',
        purchasable: 'purchasable',
        'sale-unconfirmed': 'sale not confirmed',
    },
    roiBasis: {
        'annualised-on-cost': 'Annual ROI on fees',
        'total-on-cost': 'ROI on cost',
    },
} as const;
