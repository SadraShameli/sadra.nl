export const tradeChecklistPrepMessages = {
    checks: {
        accountRiskReset: 'Account risk reset',
        economicEventsChecked: 'Economic events checked',
        htfBiasConfirmed: 'HTF bias confirmed',
        journalReviewed: 'Journal reviewed',
        keyLevelsMarked: 'Key levels marked',
        mentalCheckIn: 'Mental check-in',
        setupPlanWritten: 'Setup plan written',
    },
    clearDay: 'Clear day',
    dayScore: '{date} · {score}',
    dayScoreLabel: '{date}: {score}',
    deleteFailed: 'The prep could not be deleted.',
    disciplineScore: 'Discipline score',
    hints: {
        accountRiskReset: 'Risk per trade reset, max trades for today decided.',
        economicEventsChecked:
            'Reviewed today’s news calendar and flagged times to avoid.',
        htfBiasConfirmed:
            'Weekly and daily bias still match what was on the chart yesterday.',
        journalReviewed:
            'Read yesterday’s assessments, noted what to repeat or avoid.',
        keyLevelsMarked:
            'PD arrays, swing points, and liquidity pools drawn on every timeframe.',
        mentalCheckIn: 'Rested, focused, no off-screen distractions queued up.',
        setupPlanWritten:
            'Concrete plan written down: DOL, entry trigger, invalidation.',
    },
    last30Days: 'Last 30 days',
    noPrep: 'no prep',
    notesPlaceholder: 'One concrete thing you are watching for today.',
    prepFor: 'Prep for {date}',
    readOnly: 'Read-only view of a past day.',
    save: 'Save prep',
    saveFailed: 'The prep could not be saved. Your changes are still here.',
    today: "Today's prep",
    unreadableDetail:
        'A check that could not be read shows as not done. The stored score is unchanged until you save again.',
    unreadableTitle: 'Some checks of this day could not be read',
    update: 'Update prep',
} as const;
