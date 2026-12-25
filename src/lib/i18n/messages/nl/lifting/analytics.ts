import { type liftingAnalyticsMessages } from '~/lib/i18n/messages/en/lifting/analytics';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLiftingAnalyticsMessages: Translated<
    typeof liftingAnalyticsMessages
> = {
    dailyVolume: 'Getild gewicht per dag, afgelopen jaar',
    emptyDescription:
        'Log een training om te zien hoe vaak en hoeveel je traint.',
    emptyTitle: 'Nog niets te analyseren',
    longestStreak: 'Langste: {count, plural, one {# week} other {# weken}}',
    period: 'Periode',
    periods: { days30: '30 dagen', days90: '90 dagen', year: 'Jaar' },
    restDay: '{date}, rustdag',
    setsPerMuscle: 'Sets per spier per week',
    setsPerMuscleInfo:
        'Een spier die alleen meehelpt, telt als een halve set. Warming-up telt niet mee.',
    streakIsLongest: 'Je langste tot nu toe',
    volumePerWorkout: '{weight} per training',
    weeklyVolume: 'Getild gewicht per week',
    workoutsInPeriod:
        '{count, plural, one {# training} other {# trainingen}} in deze periode',
    workoutsPerWeek: 'Trainingen per week',
};
