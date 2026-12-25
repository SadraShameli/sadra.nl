export const accountDetailFromStateMessages = {
    chain: {
        failed: '{reason}',
        pending: 'Calculating…',
        position:
            'This account is worth {below, select, none {more than {above}} other {{above, select, none {at most as much as {below}} other {more than {above} and at most as much as {below}}}}}.',
        title: 'Compared with a new account',
        unavailable: '{step}: not calculated: {reason}',
    },
    notModeled: 'This plan cannot be calculated.',
    pathTitle: 'Next payout',
    personalRules: {
        note: 'Your own limits for this account are counted.',
        simulated: 'With your own limits.',
        title: 'Your own limits',
    },
    retire: {
        basis: {
            'average-reward-dp': 'a new account on the same plan',
            simulator: 'a new account on the same plan',
        },
        comparedWith: 'Compared with {basis}. This is information, not advice.',
        cost: 'Cost of a new account',
        days: '{days, select, 1 {1 day} other {{days} days}}',
        daysLeft: 'Days counted',
        failed: '{reason}',
        fresh: 'A new account',
        freshAfterCost: 'A new account, after its cost',
        hazardLabel: 'How this is calculated',
        keeping: 'Keep this account',
        notComparable: {
            hazard: 'Cannot be compared: a new account does not count the chance to go live',
            hazardAndTrigger:
                'Cannot be compared: a new account does not count going live',
            trigger:
                'Cannot be compared: a new account does not count going live after a total of payouts',
        },
        pending: 'Calculating…',
        perDay: '{amount} per day',
        perDayWithError: '{amount} ± {standardError} per day',
        reason: {
            'no-remaining-horizon': 'There are no days left to count.',
            'not-capacity-bound':
                'A new account may be better, but you can also have both.',
            'switch-behind': 'A new account earns less than this one.',
            unknown: 'It is not known which one is better.',
            'within-noise': 'Both are about equally good.',
        },
        slotRateHazardFree:
            'The figure for a new account does not count the chance to go live.',
        slotRateTriggerFree:
            'The figure for a new account does not count going live after a total of payouts.',
        title: 'Keep it or start again',
        verdict: {
            keep: 'Keep this account',
            'switch-beats-keep': 'A new account would earn more',
        },
    },
    rulebookFailed:
        'Not calculated, because your rulebook could not be loaded: {reason}',
    rulebookPending: 'Calculated once your rulebook is loaded.',
} as const;
