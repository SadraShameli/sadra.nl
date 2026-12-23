import { addDays, startOfDay, subDays } from 'date-fns';

import type { OverviewAssessment, OverviewWorkout } from './overview';

const BUCKET_DAYS = 7;

export interface LocalDayBucket {
    readonly assessments: readonly OverviewAssessment[];
    readonly day: Date;
    readonly workouts: readonly OverviewWorkout[];
}

interface LocalDaySource {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date;
    readonly workouts: readonly OverviewWorkout[];
}

export function bucketByLocalDay({
    assessments,
    now,
    workouts,
}: LocalDaySource): LocalDayBucket[] {
    return Array.from({ length: BUCKET_DAYS }, (_, index) => {
        const day = startOfDay(subDays(now, BUCKET_DAYS - 1 - index));
        const end = startOfDay(addDays(day, 1));
        return {
            assessments: assessments.filter(
                ({ createdAt }) => createdAt >= day && createdAt < end,
            ),
            day,
            workouts: workouts.filter(
                ({ startedAt }) => startedAt >= day && startedAt < end,
            ),
        };
    });
}
