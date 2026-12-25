import { type liftingAnalyticsMessages } from '~/lib/i18n/messages/en/lifting/analytics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingAnalyticsMessages: Translated<
    typeof liftingAnalyticsMessages
> = {
    emptyDescription: 'Log een training om de kalender te vullen.',
    emptySetsDescription:
        'Log een training om te zien hoe je sets over je spieren verdeeld zijn.',
    emptySetsTitle: 'Nog geen sets',
    emptyTitle: 'Nog geen activiteit',
    frequencyHeatmap: 'Trainingsdagen',
    longestStreak: 'Meeste weken op rij',
    sessionsPerWeek: 'Trainingen per week',
    setsPerMuscle: 'Sets per spier',
    setsPerMuscleTitle: 'Sets per spier, laatste 90 dagen',
    tonnage: 'Getild gewicht, 90 dagen',
    trainingStats: 'Trainingsstatistieken',
};
