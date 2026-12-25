export const tradeChecklistPrepMessages = {
    backToToday: 'Back to today',
    checks: {
        accountRiskReset: 'Risk for today set',
        economicEventsChecked: 'News calendar checked',
        htfBiasConfirmed: 'Direction on the higher charts checked',
        journalReviewed: 'Journal read',
        keyLevelsMarked: 'Key price levels marked',
        mentalCheckIn: 'State of mind checked',
        setupPlanWritten: 'Plan for the setup written',
    },
    dayOver: 'A new day has started',
    dayOverDetail:
        'This preparation can no longer be saved. Copy what you want to keep before you start today’s.',
    dayScore: '{date} · {score}',
    dayScoreLabel: '{date}: {score}',
    delete: 'Delete',
    deleteDescription:
        'The ticks and the notes of this day are deleted for good.',
    deleteFailed: 'The preparation could not be deleted.',
    deleteTitle: 'Delete the preparation of {date}?',
    done: '{done, number} of {total, number} done',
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
    historyHint: 'Choose a day to see what you did.',
    isDone: 'Done',
    isNotDone: 'Not done',
    last30Days: 'Last 30 days',
    less: 'Less done',
    more: 'All done',
    noPrep: 'No preparation',
    noPrepOn: 'No preparation on {date}',
    notesPlaceholder: 'One thing you watch for today.',
    prepFor: 'Preparation for {date}',
    readOnly: 'You can only look at a past day.',
    save: 'Save',
    saveFailed:
        'The preparation could not be saved. Your changes are still here.',
    startToday: 'Start today’s preparation',
    today: 'Today’s preparation',
    unreadableDetail:
        'They show as not done. The saved score stays until you save again.',
    unreadableTitle: 'Some checks of this day could not be read',
    unsaved: 'Not saved yet',
} as const;
