import type { RouterOutputs } from '~/trpc/react';

type Enrollment =
    RouterOutputs['lifting']['program']['listMine']['enrollments'][number];
type Workout = RouterOutputs['lifting']['workout']['get'];
type WorkoutExercise = Workout['exercises'][number];
type WorkoutSet = WorkoutExercise['sets'][number];

const UNKNOWN_DATE = new Date(0);
const PENDING_SET_ORDERS = [1, 2, 3];

export const PENDING_ENROLLMENT: Enrollment = {
    createdAt: UNKNOWN_DATE,
    currentDay: 1,
    currentWeek: 1,
    id: '',
    oneRepMaxes: {},
    programId: '',
    startDate: '2026-01-01',
    status: 'active',
    updatedAt: UNKNOWN_DATE,
    userId: '',
};

export const PENDING_SETTINGS: RouterOutputs['lifting']['settings']['get'] = {
    availablePlatesKg: [20, 15, 10, 5, 2.5, 1.25],
    barWeightKg: 20,
    createdAt: UNKNOWN_DATE,
    defaultRestSeconds: 120,
    unitDistance: 'm',
    unitLength: 'cm',
    unitWeight: 'kg',
    updatedAt: UNKNOWN_DATE,
    userId: '',
    weekStart: 'mon',
};

export const PENDING_WORKOUT: Workout = {
    bodyweightKg: null,
    createdAt: UNKNOWN_DATE,
    endedAt: UNKNOWN_DATE,
    exercises: [
        {
            exercise: {
                createdAt: UNKNOWN_DATE,
                defaultRestSeconds: null,
                equipment: 'barbell',
                force: 'push',
                id: '',
                imageUrl: null,
                instructions: null,
                isCustom: false,
                mechanic: 'compound',
                name: '',
                ownerId: null,
                primaryMuscle: 'chest',
                secondaryMuscles: [],
                slug: '',
                tags: [],
                updatedAt: UNKNOWN_DATE,
                videoUrl: null,
            },
            exerciseId: '',
            id: '',
            notes: null,
            order: 1,
            sets: PENDING_SET_ORDERS.map((order) => pendingSet(order)),
            supersetGroup: null,
            workoutId: '',
        },
    ],
    id: '',
    locationTag: null,
    name: null,
    notes: null,
    programDayRef: null,
    routineId: null,
    rpeOverall: null,
    startedAt: UNKNOWN_DATE,
    updatedAt: UNKNOWN_DATE,
    userId: '',
};

export const PENDING_ROUTINES: RouterOutputs['lifting']['routine']['list'] = [
    pendingRoutine('Push day', [
        'barbell-bench-press',
        'overhead-press',
        'incline-dumbbell-bench-press',
        'dumbbell-lateral-raise',
        'tricep-pushdown',
    ]),
    pendingRoutine('Pull day', [
        'barbell-row',
        'pull-up',
        'seated-cable-row',
        'face-pull',
        'barbell-curl',
    ]),
    pendingRoutine('Leg day', [
        'barbell-back-squat',
        'romanian-deadlift',
        'leg-press',
        'standing-calf-raise',
        'hanging-leg-raise',
    ]),
];

function pendingRoutine(
    name: string,
    slugs: readonly string[],
): RouterOutputs['lifting']['routine']['list'][number] {
    return {
        blocks: slugs.map((exerciseSlug) => ({ exerciseSlug, sets: 3 })),
        createdAt: UNKNOWN_DATE,
        id: name,
        lastStartedAt: UNKNOWN_DATE,
        name,
        sortOrder: 0,
        updatedAt: UNKNOWN_DATE,
        userId: '',
    };
}

function pendingSet(order: number): WorkoutSet {
    return {
        completedAt: null,
        distanceM: null,
        durationS: null,
        id: `pending-${order}`,
        isPr: false,
        notes: null,
        order,
        reps: 0,
        rir: null,
        rpe: null,
        tempo: null,
        type: 'working',
        weightKg: 0,
        workoutExerciseId: '',
    };
}
