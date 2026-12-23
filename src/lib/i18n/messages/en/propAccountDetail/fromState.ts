export const accountDetailFromStateMessages = {
    chain: {
        failed: 'Value chain: {reason}',
        pending: 'Placing the account in the value chain of its plan...',
        position:
            'Credit-free, this account is worth more than {above, select, none {none of the steps} other {{above}}} and no more than {below, select, none {none of the steps} other {{below}}}.',
        title: 'Position in the value chain of the plan',
        unavailable: 'Not available: {step}: {reason}',
    },
    computing: 'Computing the figures from this state',
    notModeled:
        'The plan of this account is not modeled by the engine, so no figures from this state can be computed.',
    pathTitle: 'Path to the next payout',
    personalRules: {
        note: 'These figures simulate your personal payout request, retained cushion, max risk per trade, max trades per day, daily loss limit and daily profit cap.',
        simulated: 'Simulated with your personal rules.',
        title: 'Personal rules',
    },
    retire: {
        basis: {
            'average-reward-dp':
                'a fresh account of the same plan at its average-reward slot rate',
            simulator:
                'a fresh account of the same plan, simulated under the same policy',
        },
        comparedWith:
            'Compared with {basis}. Information only. This comparison never changes the next action on this account.',
        cost: 'Cost of switching',
        days: '{days} days',
        daysLeft: 'Days left to earn',
        failed: 'Retire comparison: {reason}',
        fresh: 'A fresh account',
        freshAfterCost: 'A fresh account, after its cost',
        hazardLabel:
            'Live-transfer and payout-trigger assumptions behind the retire comparison',
        keeping: 'Keeping this account',
        notComparable: {
            hazard: 'Not comparable at this hazard: the fresh-account rate prices no live-transfer hazard',
            hazardAndTrigger:
                'Not comparable at this hazard and trigger: the fresh-account rate prices no live-transfer hazard and no cumulative payout trigger',
            trigger:
                'Not comparable at this trigger: the fresh-account rate prices no cumulative payout trigger',
        },
        pending: 'Comparing with a fresh account of the same plan...',
        perDay: '{amount} per day',
        perDayWithError: '{amount} per day (SE {standardError})',
        reason: {
            'no-remaining-horizon':
                'No horizon is left to earn from this account.',
            'not-capacity-bound':
                'A fresh account looks ahead, but account-slot scarcity is not tracked yet, so this comparison does not recommend switching.',
            'switch-behind':
                'A fresh account of the same plan is behind keeping this one.',
            unknown:
                'The difference cannot be judged because a standard error is missing.',
            'within-noise': 'The difference is within the simulation noise.',
        },
        slotRateHazardFree:
            'The fresh-account rate is the average-reward DP slot rate, which prices no live-transfer hazard, while the keep rate prices yours.',
        slotRateTriggerFree:
            'The fresh-account rate is the average-reward DP slot rate, which prices no cumulative payout trigger, while the keep rate prices the firm confirmed one.',
        title: 'Keep or start a fresh account',
        verdict: {
            keep: 'Keep this account',
            'switch-beats-keep': 'A fresh account would beat keeping this one',
        },
    },
    rulebookFailed:
        'Your rulebook could not be loaded, so the figures from this state cannot be computed: {reason}',
    rulebookPending:
        'Your rulebook has not loaded, so the figures from this state cannot be computed yet.',
} as const;
