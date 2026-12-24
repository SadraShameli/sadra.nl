import type {
    OverviewAssessment,
    OverviewRecord,
    OverviewWorkout,
} from '~/lib/dashboard/overview';

export function assessment(
    overrides: Partial<OverviewAssessment> = {},
): OverviewAssessment {
    return {
        createdAt: new Date('2026-12-23T10:00:00Z'),
        executionDeviations: [],
        followedPlan: true,
        grade: 'A-',
        id: 'assessment',
        outcome: 'win',
        outcomeR: 2,
        ...overrides,
    };
}

export function record(
    overrides: Partial<OverviewRecord> = {},
): OverviewRecord {
    return {
        achievedAt: new Date('2026-12-21T18:00:00Z'),
        exerciseName: 'Bench Press',
        exerciseSlug: 'bench-press',
        id: 'record',
        reps: 5,
        weightKg: 92.5,
        ...overrides,
    };
}

export function workout(
    overrides: Partial<OverviewWorkout> = {},
): OverviewWorkout {
    return {
        endedAt: new Date('2026-12-23T08:20:00Z'),
        id: 'workout',
        name: 'Leg day',
        setCount: 20,
        startedAt: new Date('2026-12-23T07:05:00Z'),
        ...overrides,
    };
}
