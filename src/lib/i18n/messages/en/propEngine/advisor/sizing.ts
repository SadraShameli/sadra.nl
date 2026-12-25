export const propEngineAdvisorSizingMessages = {
    consistencyCeilingNote: {
        'already-pushed-out':
            'Your best day already delays the payout, so today has no profit to stop at.',
        'fresh-cycle':
            'There is no profit yet since the last payout, so today has no profit to stop at.',
    },
    constraint: {
        'ceiling-cap': 'Because of the profit you stop at today.',
        'consistency-cap': 'Because of the consistency rule.',
        'cushion-cap':
            'This is all that is left above the drawdown limit; losing it ends the account.',
        'daily-loss-cap': 'Because of the daily loss limit.',
        'daily-profit-cap': 'Because of the profit you stop at for the day.',
        'no-cushion':
            'Nothing is left above the drawdown limit, so there is no room for a trade.',
        'personal-cap': 'Because of your own limit.',
        'remaining-target-cap':
            'Because you need no more to reach the profit target.',
    },
    dayStopReason: {
        'ceiling-reached': 'You have reached the profit to stop at.',
        'ladder-exhausted': 'All steps of the ladder are used.',
        'max-trades': 'You took all trades for today.',
        'no-loss-room': 'You may not lose any more today.',
        'stop-rule': 'Your rule says stop for today.',
    },
    planEnd: {
        'ceiling-reached':
            'The plan stops after {count, plural, one {{count, number} trade} other {{count, number} trades}}: the profit limit for today leaves no room for another one.',
        'ladder-exhausted':
            'The plan stops after {count, plural, one {{count, number} trade} other {{count, number} trades}}: your ladder has no next step.',
        'max-trades':
            'The plan stops after {count, plural, one {{count, number} trade} other {{count, number} trades}}, your maximum for one day.',
        'no-loss-room':
            'The plan stops after {count, plural, one {{count, number} trade} other {{count, number} trades}} if you lose all of them: there is no room left for another loss.',
        'stop-rule':
            'The plan stops after {count, plural, one {{count, number} trade} other {{count, number} trades}} if you lose all of them: your stop rule then ends the day.',
    },
    provenance: {
        'Fixed funded risk and take profit':
            'Fixed funded risk and take profit',
        'from the MFF Rapid EOD 50K search, extrapolated to this plan':
            'Steps found for MFF Rapid 50K',
        'General derivation for any plan': 'Starts small and goes up',
        'Live account percent of cushion':
            'Part of the cushion on a live account',
        'Maximum eval risk the plan allows, with a daily cap':
            'Largest risk the plan allows',
    },
    retainedCushionBasis: {
        'hard-rule-2-default': 'the standard cushion',
        'live-one-drawdown': 'the drawdown of the live account',
        'personal-override': 'your own choice',
        'rulebook-size': 'from your rulebook',
    },
} as const;
