import type { RouterInputs, RouterOutputs } from '~/trpc/react';

export type ActiveExercise = ActiveWorkout['exercises'][number];

export type ActiveWorkout = NonNullable<
    RouterOutputs['lifting']['workout']['getActive']
>;

export interface WorkoutChanges {
    readonly addedExercises: readonly ActiveExercise[];
    readonly addedSets: readonly RouterInputs['lifting']['set']['create'][];
    readonly deletedSets: readonly Identified[];
    readonly removedExercises: readonly Identified[];
    readonly updatedSets: readonly RouterInputs['lifting']['set']['update'][];
}

type ActiveSet = ActiveExercise['sets'][number];

interface Identified {
    readonly id: string;
}

export function workoutWithChanges(
    workout: ActiveWorkout,
    changes: WorkoutChanges,
): ActiveWorkout {
    const { addedExercises, removedExercises } = changes;
    return {
        ...workout,
        exercises: [
            ...workout.exercises,
            ...addedExercises.filter(({ id }) => !hasId(workout.exercises, id)),
        ]
            .filter(({ id }) => !hasId(removedExercises, id))
            .map((exercise) => ({
                ...exercise,
                sets: setsWithChanges(exercise, changes, workout.startedAt),
            })),
    };
}

function hasId(rows: readonly Identified[], id: string): boolean {
    return rows.some((row) => row.id === id);
}

function newSet(
    input: WorkoutChanges['addedSets'][number],
    order: number,
): ActiveSet {
    return {
        completedAt: null,
        distanceM: input.distanceM ?? null,
        durationS: input.durationS ?? null,
        id: input.id,
        isPr: false,
        notes: input.notes ?? null,
        order,
        reps: input.reps ?? null,
        rir: input.rir ?? null,
        rpe: input.rpe ?? null,
        tempo: input.tempo ?? null,
        type: input.type,
        weightKg: input.weightKg ?? null,
    };
}

function setsWithChanges(
    { id: workoutExerciseId, sets }: ActiveExercise,
    { addedSets, deletedSets, updatedSets }: WorkoutChanges,
    completedAt: Date,
): ActiveSet[] {
    const lastOrder = sets.at(-1)?.order ?? 0;
    const added = addedSets
        .filter(
            (set) =>
                set.workoutExerciseId === workoutExerciseId &&
                !hasId(sets, set.id),
        )
        .map((set, index) => newSet(set, lastOrder + index + 1));
    return [...sets, ...added]
        .filter(({ id }) => !hasId(deletedSets, id))
        .map((set) => {
            const updates = updatedSets.filter(({ id }) => id === set.id);
            const update = updates.at(-1);
            if (update === undefined) return set;
            return {
                ...newSet({ ...update, workoutExerciseId }, set.order),
                completedAt: updates.some(
                    ({ isCompleted }) => isCompleted === true,
                )
                    ? (set.completedAt ?? completedAt)
                    : set.completedAt,
                isPr: set.isPr,
            };
        });
}
