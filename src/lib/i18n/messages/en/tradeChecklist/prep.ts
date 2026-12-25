export const tradeChecklistPrepMessages = {
    checks: {
        accountRiskReset: 'Risk for today set',
        economicEventsChecked: 'News calendar checked',
        htfBiasConfirmed: 'Direction on the higher charts checked',
        journalReviewed: 'Journal read',
        keyLevelsMarked: 'Key price levels marked',
        mentalCheckIn: 'State of mind checked',
        setupPlanWritten: 'Plan for the setup written',
    },
    clearDay: 'Delete this day',
    dayScore: '{date} · {score}',
    dayScoreLabel: '{date}: {score}',
    deleteFailed: 'The preparation could not be deleted.',
    disciplineScore: 'Done today',
    hints: {
        accountRiskReset:
            'You know your risk per trade and how many trades you may take.',
        economicEventsChecked: 'You know at which times to stay out.',
        htfBiasConfirmed:
            'The weekly and daily direction are still the same as yesterday.',
        journalReviewed:
            'You read yesterday’s trades and noted what to repeat or avoid.',
        keyLevelsMarked:
            'Highs, lows and price zones are drawn on every chart.',
        mentalCheckIn:
            'Rested, focused and nothing else that needs your attention.',
        setupPlanWritten:
            'Price target, what makes you enter and what makes the idea wrong.',
    },
    last30Days: 'Last 30 days',
    noPrep: 'No preparation',
    notesPlaceholder: 'One thing you watch for today.',
    prepFor: 'Preparation for {date}',
    readOnly: 'You can only look at a past day.',
    save: 'Save preparation',
    saveFailed:
        'The preparation could not be saved. Your changes are still here.',
    today: 'Today’s preparation',
    unreadableDetail:
        'They show as not done. The saved score stays until you save again.',
    unreadableTitle: 'Some checks of this day could not be read',
    update: 'Save changes',
} as const;
