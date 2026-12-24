export const edgePageMessages = {
    basis: 'Based on <strong>n = {sampleSize}</strong> journal {count, plural, one {trade} other {trades}} with a recorded result; breakevens count as trades that did not win.',
    carriesMeasured:
        'Carries over your measured win rate and your measured 1:{rr} reward:risk from n = {sampleSize} wins and losses.',
    carriesWinRate:
        "Carries over your measured win rate. The 1:{rr} reward:risk is still the rulebook''s assumption, not measured from your trades.",
    drift: {
        above: 'Above the assumption',
        below: 'Below the assumption',
        'no-trades': 'No trades yet',
        'too-few-trades': 'Too few trades to tell',
        'within-noise': 'Within noise',
    },
    driftInfo: {
        flagged:
            'Drift is flagged only when the journal sits more than {standardErrors} standard errors from the assumption, with the standard error taken at the assumed win rate and reward to risk.',
        minimum:
            'It waits until the journal holds enough trades to expect at least {minimum} wins and {minimum} losses at that win rate.',
        title: 'How drift is flagged',
    },
    emptyDescription:
        'No journal trade in this range has a recorded win, loss or breakeven with an R result.',
    emptyTitle: 'No trades to compare',
    expectancy: {
        description:
            "Average R per counted trade; the rulebook''s 1:{rr} at its win rate sets the assumption.",
        title: 'Expectancy',
    },
    filters: {
        days: 'Journal days',
        daysPlaceholder: 'All journal days',
        label: 'Journal filters',
    },
    lead: "Your journal's win rate and expectancy next to the win rate and reward to risk your rulebook assumes.",
    loadFailed: 'The journal edge could not be loaded',
    loading: 'Loading your journal edge',
    metaDescription:
        'Your trade journal win rate and expectancy next to the rulebook assumptions, display only.',
    metaTitle: 'Journal edge',
    metric: {
        assumed: 'Rulebook assumes',
        interval: '95% CI {lower} to {upper}, n = {sampleSize}',
        noObserved:
            'No journal trade in this range has a recorded result for this figure.',
        observed: 'Your journal',
        standardError: 'standard error {error}',
    },
    openJournal: 'Open the trade journal',
    readOnly:
        'Read only: journal numbers never change your rulebook or the sizing advice.',
    title: 'Journal edge',
    truncatedDetail:
        'More than {limit} journal trades match, so only the latest {limit} are counted. Narrow the range to include older ones.',
    truncatedTitle: 'Only the latest trades are counted',
    tryMeasured: 'Try my measured win rate in the calculator',
    winRate: {
        description: 'Share of counted trades that were wins.',
        title: 'Win rate',
    },
} as const;
