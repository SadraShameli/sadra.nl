export const propEngineAdvisorSizingMessages = {
    consistencyCeilingNote: {
        'already-pushed-out':
            "No consistency ceiling applies today: the payout is already pushed out by this cycle's best day.",
        'fresh-cycle':
            'No consistency ceiling applies today: this cycle has no profit yet, so on the first profitable day the best day is all of the cycle profit, and the rule is checked at the payout request.',
    },
    constraint: {
        'ceiling-cap': "Capped by today's profit ceiling.",
        'consistency-cap': 'Capped by the funded consistency rule.',
        'cushion-cap': 'Capped so the retained cushion stays intact.',
        'daily-loss-cap': 'Capped by the daily loss limit.',
        'daily-profit-cap': 'Capped by the daily profit cap.',
        'no-cushion':
            'No retained cushion is configured, so no cushion cap applies.',
        'personal-cap': 'Capped by a personal risk limit.',
        'remaining-target-cap': 'Capped by the profit remaining to the target.',
    },
    dayStopReason: {
        'ceiling-reached': "Stopped: today's profit ceiling was reached.",
        'ladder-exhausted': 'Stopped: every rung in the ladder has been used.',
        'max-trades': 'Stopped: the maximum trades for today were reached.',
        'no-loss-room': 'Stopped: no loss room remains today.',
        'stop-rule': "Stopped: today's stop rule fired.",
    },
    provenance: {
        'Fixed funded risk and take profit':
            'Fixed funded risk and take profit',
        'from the MFF Rapid EOD 50K search, extrapolated to this plan':
            'from the MFF Rapid EOD 50K search, extrapolated to this plan',
        'General derivation for any plan': 'General derivation for any plan',
        'Live account percent of cushion': 'Live account percent of cushion',
        'Maximum eval risk the plan allows, with a daily cap':
            'Maximum eval risk the plan allows, with a daily cap',
    },
    retainedCushionBasis: {
        'hard-rule-2-default': 'the standard minimum cushion',
        'live-one-drawdown': 'one live drawdown',
        'personal-override': 'your personal override',
        'rulebook-size': "your rulebook's retained cushion",
    },
} as const;
