export const tradeChecklistAnalyticsMessages = {
    acrossWithR: 'across {outcomes} with R',
    averageOutcome: 'Avg outcome R',
    averageOverR: 'avg R over {outcomes} with R',
    calibrationEmptyDescription:
        'Record outcome R values to see if A grades actually outperform B.',
    calibrationTitle: 'Grade calibration (avg outcome R per grade)',
    cohortCaption:
        '{count, plural, one {# trade} other {# trades}} · {averageR} avg',
    cohortsMissing:
        'Need at least 3 outcomes recorded for each cohort (followed plan vs deviated).',
    cohortsMissingDetail:
        'Use the “Execution details” section when recording outcomes.',
    component: 'Component',
    correlationEmptyDescription:
        'Grade more setups with recorded outcomes to compare this component.',
    correlationEmptyTitle: 'Not enough outcomes yet',
    correlationFilter: 'Correlation component',
    correlationInfo:
        'Bucketed by % of component max earned. Higher buckets should produce higher avg R if the section has edge.',
    correlationTitle: 'Component score correlation',
    cumulativeEmptyDescription:
        'Record outcomes with R values to see the equity curve.',
    cumulativeEmptyTitle: 'No R outcomes yet',
    cumulativeR: 'Cumulative R',
    cumulativeTitle: 'Cumulative R over time',
    currentStreak: 'Current streak',
    deviated: 'Deviated',
    deviationDetail: '{count, number} · WR {winRate}',
    deviationsEmptyDescription:
        'Deviations you tag when recording outcomes show up here.',
    deviationsEmptyTitle: 'No deviations yet',
    deviationsTitle: 'Most frequent deviations',
    distributionEmptyDescription:
        'Record outcomes to see how they are distributed.',
    distributionTitle: 'Outcome distribution',
    emptyDescription: 'Grade setups and record outcomes to see analytics here.',
    executionTitle: 'Execution impact',
    expectancy: 'Expectancy',
    filters: 'Analytics filters',
    followedPlan: 'Followed plan',
    followedVersusDeviated: 'Plan-followed vs deviated',
    lossStreak: 'loss streak',
    noOutcomesReason: 'Needs at least one win, loss or breakeven outcome.',
    noOutcomesYet: 'No outcomes yet',
    noRReason:
        'Needs at least one win, loss or breakeven outcome with an R value recorded.',
    noStreak: 'no streak',
    outcomeCount: '{count, plural, one {# outcome} other {# outcomes}}',
    outcomesWithR: '{outcomes}, {withR, number} with R',
    sampleSize: 'n={count, number}',
    tradesGraded: 'Trades graded',
    unreadableDetail:
        'Their results still count. Where a detail is missing, the assessment is left out of the window, component and deviation charts.',
    unreadableTitle:
        'The stored details of {count, plural, one {# assessment} other {# assessments}} could not be read in full',
    windowsEmptyDescription:
        'Take trades inside macro windows and record outcomes to see per-window performance.',
    windowsEmptyTitle: 'No window outcomes yet',
    windowsTitle: 'Performance by macro window',
    winRateByGradeEmptyDescription:
        'Record win, loss or breakeven outcomes to see win rate per grade.',
    winRateByGradeTitle: 'Win rate by grade',
    winStreak: 'win streak',
} as const;
