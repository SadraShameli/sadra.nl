import { type liftingGoalsMessages } from '~/lib/i18n/messages/en/lifting/goals';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingGoalsMessages: Translated<
    typeof liftingGoalsMessages
> = {
    achieved: 'Doel behaald.',
    achievementHeatmap: 'Behaalde doelen',
    achievementRate: 'Percentage behaald',
    achievementRateCaption: '{rate, number}% behaald',
    achievementRateDetail:
        '{achieved, number} van {total, number} doelen · {rate, number}%',
    allGoals: 'Alle doelen',
    allStatuses: 'Alle statussen',
    anyTargetDate: 'Elke datum',
    create: 'Doel toevoegen',
    created: 'Doel toegevoegd.',
    createdColumn: 'Toegevoegd',
    deleted: 'Doel verwijderd.',
    deleteDescription: 'Dit doel wordt definitief verwijderd.',
    deleteTitle: 'Doel verwijderen?',
    dueIn: 'Over {days, plural, one {# dag} other {# dagen}}',
    dueToday: 'Vandaag',
    emptyDescription: 'Stel een doel in en volg je voortgang.',
    emptyTitle: 'Nog geen doelen',
    heatmapCell: '{date} · {count, number} behaald',
    heatmapEmptyDescription:
        'Doelen die je als behaald markeert, verschijnen hier.',
    heatmapEmptyTitle: 'Nog niets behaald',
    markAchieved: 'Markeren als behaald',
    markers: {
        achieved: 'Behaald',
        targetOverdue: 'Streefdatum verstreken',
        targetUpcoming: 'Streefdatum komt eraan',
    },
    markFailed: 'Markeren als niet behaald',
    newGoal: 'Doel toevoegen',
    noun: 'doelen',
    overdue: '{days, plural, one {# dag} other {# dagen}} te laat',
    pause: 'Pauzeren',
    reopen: 'Heropenen',
    resume: 'Hervatten',
    target: 'Streefwaarde',
    targetCalendar: 'Kalender met streefdatums',
    targetDate: 'Streefdatum',
    targetReps: '{value} herhalingen',
    targetValue: 'Streefwaarde',
    targetWeekly: '{value} per week',
    targetWeeks: '{value, select, 1 {1 week} other {{value} weken}}',
    unassigned: 'Geen oefening',
};
