export const edgePageMessages = {
    basis: 'Based on <strong>{sampleSize}</strong> {count, plural, one {trade} other {trades}} from your journal. Break-even counts as not won.',
    carriesMeasured:
        'Uses your own win rate and reward to risk of {rr}:1, from {sampleSize, select, 1 {1 win or loss} other {{sampleSize} wins and losses}}. Break-even trades do not count for that.',
    carriesWinRate:
        'Uses your own win rate. The reward to risk of {rr}:1 comes from your rulebook.',
    drift: {
        above: 'Better than your rulebook',
        below: 'Worse than your rulebook',
        'no-trades': 'No trades yet',
        'too-few-trades': 'Too few trades to tell',
        'within-noise': 'About the same',
    },
    driftInfo: {
        flagged:
            'You only see “better” or “worse” when the difference is too large for chance ({standardErrors} times the margin).',
        minimum:
            'It needs at least {minimum} expected wins and {minimum} losses.',
        title: 'When it counts as different',
    },
    emptyDescription:
        'Grade a setup with the checklist and record the result to see it here.',
    emptyRange: {
        description: 'Choose other dates to see your results.',
        title: 'No trades on these dates',
    },
    emptyTitle: 'No trades yet',
    expectancy: {
        description: 'What you earn per trade, in R. A full loss is -1R.',
        title: 'Average per trade',
    },
    filters: {
        days: 'Dates',
        daysPlaceholder: 'Any date',
        label: 'Filters',
    },
    lead: 'Your real results next to what your rulebook expects.',
    loadFailed: 'Your results could not be loaded',
    metric: {
        assumed: 'Your rulebook',
        noObserved: 'No trade in this period has a result.',
        observed: 'Your journal',
        standardError:
            '{hasInterval, select, true {Most likely {lower} to {upper}} other {Margin ± {error}}}',
    },
    readOnly:
        'Only to compare. This never changes your rulebook or your advice.',
    runChecklist: 'Start checklist',
    truncatedDetail:
        'Only your latest {limit} trades are counted. Choose a shorter period to see older ones.',
    truncatedTitle: 'Only the latest trades are counted',
    tryMeasured: 'Open in the calculator',
    winRate: {
        description: 'How many of your trades you win.',
        title: 'Win rate',
    },
} as const;
