import { type liftingGoalsMessages } from '~/lib/i18n/messages/en/lifting/goals';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingGoalsMessages: Translated<
    typeof liftingGoalsMessages
> = {
    achieved: 'Doel behaald, goed gedaan.',
    achievementHeatmap: 'Heatmap van behaalde doelen',
    achievementRate: 'Percentage behaald',
    achievementRateCaption: '{rate, number}% behaald',
    achievementRateDetail:
        '{achieved, number} / {total, number} doelen · {rate, number}%',
    allGoals: 'Alle doelen',
    allStatuses: 'Alle statussen',
    anyTargetDate: 'Elke streefdatum',
    create: 'Doel aanmaken',
    created: 'Doel aangemaakt',
    createdColumn: 'Aangemaakt',
    deleted: 'Doel verwijderd',
    deleteDescription: 'Dit doel wordt definitief verwijderd.',
    deleteTitle: 'Doel verwijderen?',
    dueIn: 'over {days, number}d',
    dueToday: 'vandaag',
    emptyDescription:
        'Stel hierboven bij Nieuw doel een streefwaarde in, dan heb je iets om naartoe te werken.',
    emptyTitle: 'Nog geen doelen',
    heatmapCell: '{date} · {count, number} behaald',
    heatmapEmptyDescription:
        'Markeer doelen als behaald om deze heatmap te vullen.',
    heatmapEmptyTitle: 'Nog niets behaald',
    markAchieved: 'Markeren als behaald',
    markers: {
        achieved: 'Behaald',
        targetOverdue: 'Streefdatum verstreken',
        targetUpcoming: 'Streefdatum komt eraan',
    },
    markFailed: 'Markeren als niet behaald',
    newGoal: 'Nieuw doel',
    noun: 'doelen',
    overdue: '{days, number}d te laat',
    pause: 'Pauzeren',
    reopen: 'Heropenen',
    resume: 'Hervatten',
    target: 'Streefwaarde',
    targetCalendar: 'Kalender met streefdatums',
    targetDate: 'Streefdatum',
    targetReps: '{value} reps',
    targetValue: 'Streefwaarde',
    targetWeekly: '{value} /wk',
    targetWeeks: '{value} wk',
    unassigned: 'Zonder oefening',
};
