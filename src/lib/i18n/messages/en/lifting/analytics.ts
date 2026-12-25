export const liftingAnalyticsMessages = {
    dailyVolume: 'Weight lifted per day, last year',
    emptyDescription: 'Log a workout to see how often and how much you train.',
    emptyTitle: 'Nothing to analyze yet',
    longestStreak: 'Longest: {count, plural, one {# week} other {# weeks}}',
    period: 'Period',
    periods: { days30: '30 days', days90: '90 days', year: 'Year' },
    restDay: '{date}, rest day',
    setsPerMuscle: 'Sets per muscle per week',
    setsPerMuscleInfo:
        'A muscle that only helps with an exercise counts as half a set. Warm-ups do not count.',
    streakIsLongest: 'Your longest so far',
    volumePerWorkout: '{weight} per workout',
    weeklyVolume: 'Weight lifted per week',
    workoutsInPeriod:
        '{count, plural, one {# workout} other {# workouts}} in this period',
    workoutsPerWeek: 'Workouts per week',
} as const;
