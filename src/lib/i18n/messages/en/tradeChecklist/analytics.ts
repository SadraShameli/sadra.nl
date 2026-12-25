export const tradeChecklistAnalyticsMessages = {
    acrossWithR: 'Over {outcomes} with R',
    averageOutcome: 'Average result (R)',
    averageOverR: 'Average R over {outcomes}',
    calibrationEmptyDescription:
        'Record results with R to see if A trades do better than B trades.',
    calibrationTitle: 'Average result per grade (R)',
    cohortCaption:
        '{count, plural, one {# trade} other {# trades}} · {averageR} on average',
    cohortsMissing:
        'Needs at least 3 results where you followed the plan and 3 where you did not.',
    cohortsMissingDetail:
        'Fill in the “Execution details” when you record a result.',
    component: 'Part',
    correlationEmptyDescription: 'Record more results to compare this part.',
    correlationEmptyTitle: 'Not enough outcomes yet',
    correlationFilter: 'Part',
    correlationInfo:
        'Trades are grouped by how well they scored on this part. If the part matters, higher scores have a better average result.',
    correlationTitle: 'Result by score of each part',
    cumulativeEmptyDescription: 'Record results with R to see how they add up.',
    cumulativeEmptyTitle: 'No results in R yet',
    cumulativeR: 'Total R',
    cumulativeTitle: 'Total result over time (R)',
    currentStreak: 'Trades in a row',
    deviated: 'Deviated',
    deviationDetail:
        '{count, plural, one {# trade} other {# trades}} · win rate {winRate}',
    deviationsEmptyDescription:
        'Deviations you record with a result appear here.',
    deviationsEmptyTitle: 'No deviations yet',
    deviationsTitle: 'Most common deviations',
    distributionEmptyDescription: 'Record results to see how they are divided.',
    distributionTitle: 'Wins, losses and break-even',
    emptyDescription: 'Grade setups and record the results to see them here.',
    executionTitle: 'Following the plan',
    expectancy: 'Average per trade',
    filters: 'Filters',
    followedPlan: 'Followed plan',
    followedVersusDeviated: 'Followed the plan or not',
    lossStreak: 'Losses in a row',
    noOutcomesReason: 'Needs at least one win, loss or break-even.',
    noOutcomesYet: 'No results yet',
    noRReason: 'Needs at least one result with an R value.',
    noStreak: 'No streak',
    outcomeCount: '{count, plural, one {# result} other {# results}}',
    outcomesWithR: '{outcomes}, {withR, number} with R',
    sampleSize: '{count, plural, one {# trade} other {# trades}}',
    shareOfPoints: 'Share of the points earned',
    trades: 'Trades',
    tradesGraded: 'Trades graded',
    unreadableDetail:
        'Their results still count, but they are missing from the charts per window, part and deviation.',
    unreadableTitle:
        'Some details of {count, plural, one {# assessment} other {# assessments}} could not be read',
    windowsEmptyDescription:
        'Record results of trades inside your trading hours to compare the windows.',
    windowsEmptyTitle: 'No results per window yet',
    windowsTitle: 'Win rate per window',
    winRateByGradeEmptyDescription:
        'Record results to see the win rate per grade.',
    winRateByGradeTitle: 'Win rate per grade',
    winStreak: 'Wins in a row',
} as const;
