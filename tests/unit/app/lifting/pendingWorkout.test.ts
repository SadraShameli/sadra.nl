import { describe, expect, it } from 'vitest';

import {
    type ActiveWorkout,
    type WorkoutChanges,
    workoutWithChanges,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/pendingWorkout';

const DONE_AT = new Date('2026-12-28T10:05:00Z');
const NO_CHANGES: WorkoutChanges = {
    addedExercises: [],
    addedSets: [],
    deletedSets: [],
    removedExercises: [],
    updatedSets: [],
};

const WORKOUT: ActiveWorkout = {
    bodyweightKg: null,
    endedAt: null,
    exercises: [exerciseWith('squat', [setOf('first', 1), setOf('second', 2)])],
    id: 'workout',
    name: null,
    notes: null,
    startedAt: new Date('2026-12-28T10:00:00Z'),
};

function exerciseWith(
    id: string,
    sets: ActiveWorkout['exercises'][number]['sets'],
): ActiveWorkout['exercises'][number] {
    return {
        exercise: {
            defaultRestSeconds: null,
            equipment: 'barbell',
            isCustom: false,
            name: id,
            slug: id,
        },
        id,
        sets,
    };
}

function setOf(
    id: string,
    order: number,
    completedAt: Date | null = null,
): ActiveWorkout['exercises'][number]['sets'][number] {
    return {
        completedAt,
        distanceM: null,
        durationS: null,
        id,
        isPr: false,
        notes: null,
        order,
        reps: 5,
        rir: null,
        rpe: null,
        tempo: null,
        type: 'working',
        weightKg: 100,
    };
}

function shownSets(changes: Partial<WorkoutChanges>, workout = WORKOUT) {
    return workoutWithChanges(workout, { ...NO_CHANGES, ...changes })
        .exercises.flatMap(({ sets }) => sets)
        .map(({ completedAt, id, order, weightKg }) => ({
            id,
            isDone: completedAt !== null,
            order,
            weightKg,
        }));
}

describe('a workout with changes that are still being saved', () => {
    it('ticks off two sets that were pressed right after each other', () => {
        expect(
            shownSets({
                updatedSets: ['first', 'second'].map((id) => ({
                    id,
                    isCompleted: true,
                    reps: 5,
                    type: 'working' as const,
                    weightKg: 105,
                })),
            }),
        ).toEqual([
            { id: 'first', isDone: true, order: 1, weightKg: 105 },
            { id: 'second', isDone: true, order: 2, weightKg: 105 },
        ]);
    });

    it('keeps a finished set finished when only its numbers change', () => {
        const [first] = workoutWithChanges(
            {
                ...WORKOUT,
                exercises: [
                    exerciseWith('squat', [setOf('first', 1, DONE_AT)]),
                ],
            },
            {
                ...NO_CHANGES,
                updatedSets: [{ id: 'first', reps: 6, type: 'working' }],
            },
        ).exercises.flatMap(({ sets }) => sets);
        expect(first).toMatchObject({ completedAt: DONE_AT, reps: 6 });
    });

    it('keeps a set done when its numbers change before the tick is saved', () => {
        expect(
            shownSets({
                updatedSets: [
                    { id: 'second', isCompleted: true, type: 'working' },
                    { id: 'second', reps: 6, type: 'working' },
                ],
            }).at(-1),
        ).toMatchObject({ id: 'second', isDone: true });
    });

    it('shows an added set once, also when the server already has it', () => {
        const added = ['second', 'third'].map((id) => ({
            id,
            type: 'working' as const,
            workoutExerciseId: 'squat',
        }));
        expect(
            shownSets({ addedSets: added }).map(({ id, order }) => [id, order]),
        ).toEqual([
            ['first', 1],
            ['second', 2],
            ['third', 3],
        ]);
    });

    it('ticks off a set that is itself still being added', () => {
        expect(
            shownSets({
                addedSets: [
                    {
                        id: 'third',
                        type: 'working',
                        workoutExerciseId: 'squat',
                    },
                ],
                updatedSets: [
                    { id: 'third', isCompleted: true, type: 'working' },
                ],
            }).at(-1),
        ).toMatchObject({ id: 'third', isDone: true, order: 3 });
    });

    it('leaves out removed sets and exercises and adds new exercises last', () => {
        const { exercises } = workoutWithChanges(
            {
                ...WORKOUT,
                exercises: [...WORKOUT.exercises, exerciseWith('row', [])],
            },
            {
                ...NO_CHANGES,
                addedExercises: [exerciseWith('press', [])],
                deletedSets: [{ id: 'first' }],
                removedExercises: [{ id: 'row' }],
            },
        );
        expect(
            exercises.map(({ id, sets }) => [id, sets.map((set) => set.id)]),
        ).toEqual([
            ['squat', ['second']],
            ['press', []],
        ]);
    });
});
