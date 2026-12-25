export const edgePageMessages = {
    basis: 'Based on <strong>{sampleSize}</strong> {count, plural, one {trade} other {trades}} from your journal. Break-even counts as not won.',
    carriesMeasured:
        'Uses your own win rate and reward to risk of {rr}:1, from {sampleSize, select, 1 {1 trade} other {{sampleSize} trades}}.',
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
        'Record the results of your trades in the journal to see them here.',
    emptyTitle: 'No trades to compare',
    expectancy: {
        description:
            'What you earn per trade on average, in R. Your rulebook expects {rr}:1.',
        title: 'Average per trade',
    },
    filters: {
        days: 'Dates',
        daysPlaceholder: 'Any date',
        label: 'Filters',
    },
    lead: 'Your real results next to what your rulebook expects.',
    loadFailed: 'Your results could not be loaded',
    metaDescription: 'Your real results next to what your rulebook expects.',
    metaTitle: 'Edge',
    metric: {
        assumed: 'Your rulebook',
        interval:
            'Between {lower} and {upper}, from {sampleSize, select, 1 {1 trade} other {{sampleSize} trades}}',
        noObserved: 'No trade in this period has a result.',
        observed: 'Your journal',
        standardError: 'Margin ± {error}',
    },
    openJournal: 'Open the journal',
    readOnly:
        'Only to compare. This never changes your rulebook or your advice.',
    title: 'Edge',
    truncatedDetail:
        'Only your latest {limit} trades are counted. Choose a shorter period to see older ones.',
    truncatedTitle: 'Only the latest trades are counted',
    tryMeasured: 'Use my own win rate in the calculator',
    winRate: {
        description: 'How many of your trades you win.',
        title: 'Win rate',
    },
} as const;
