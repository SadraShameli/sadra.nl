export const tradeChecklistAnalyticsMessages = {
    averageOutcome: 'Average result (R)',
    averageOverR: 'Average R over {outcomes}',
    calibrationEmptyDescription:
        'Record results with R to see if A trades do better than B trades.',
    calibrationTitle: 'Average result per grade (R)',
    cohortCaption:
        '{count, plural, one {# trade} other {# trades}} · {averageR} on average',
    cohortCaptionWithoutR:
        '{count, plural, one {# trade} other {# trades}} without a result in R',
    cohortsMissing:
        'Needs at least 3 results where you followed the plan and 3 where you did not.',
    cohortsMissingDetail:
        'Answer “Did you follow the plan?” when you record a result.',
    component: 'Part',
    correlationEmptyDescription: 'Record more results to compare this part.',
    correlationEmptyTitle: 'Not enough outcomes yet',
    correlationInfo:
        'Trades are grouped by how well they scored on this part. If the part matters, higher scores have a better average result.',
    correlationTitle: 'Result by score of each part',
    cumulativeEmptyDescription: 'Record results with R to see how they add up.',
    cumulativeEmptyTitle: 'No results in R yet',
    cumulativeR: 'Total R',
    cumulativeTitle: 'Total result over time (R)',
    deviated: 'Deviated',
    deviation: 'Deviation',
    deviationsEmptyDescription:
        'Deviations you record with a result appear here.',
    deviationsEmptyTitle: 'No deviations yet',
    deviationsTitle: 'Most common deviations',
    distributionTitle: 'Wins, losses and break-even',
    emptyDescription: 'Grade setups and record the results to see them here.',
    executionTitle: 'Following the plan',
    expectancy: 'Average per trade',
    followedPlan: 'Followed plan',
    followedVersusDeviated: 'Followed the plan or not',
    noAssessmentsWithPlan: 'No trades with this plan yet',
    noOutcomesDescription: 'Open a trade in the journal and record its result.',
    noOutcomesWithPlan: 'No results with this plan yet',
    noOutcomesYet: 'No results yet',
    noRReason: 'Needs at least one result with an R value.',
    openJournal: 'Open the journal',
    outcomeCount: '{count, plural, one {# result} other {# results}}',
    outcomesWithR: '{outcomes}, {withR, number} with R',
    shareOfPoints: 'Share of the points earned',
    showAllDeviations: 'Show all {count, number}',
    trades: 'Trades',
    tradesGraded: 'Trades graded',
    unreadableDetail:
        'Their results still count, but they are missing from the charts per window, part and deviation.',
    unreadableTitle:
        'Some details of {count, plural, one {# trade} other {# trades}} could not be read',
    windowsEmptyDescription:
        'Record results of trades inside your trading hours to compare the windows.',
    windowsEmptyTitle: 'No results per window yet',
    windowsTitle: 'Win rate per window',
    winRateByGradeTitle: 'Win rate per grade',
    winRateShort: 'Win %',
    winRateValue: '{winRate} win rate',
    withTradeCount: '{name} (number of trades)',
} as const;
