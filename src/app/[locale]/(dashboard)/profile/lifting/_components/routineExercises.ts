import {
    exerciseNameOf,
    type ExerciseNames,
} from '~/lib/lifting/exerciseNames';
import {
    type ExerciseDraft,
    repsOf,
} from '~/lib/lifting/programs/ProgramDraft';
import { type CreateRoutineInput } from '~/lib/lifting/schemas';

export type RoutineBlocks = CreateRoutineInput['blocks'];

export function routineBlocksOf(
    exercises: readonly ExerciseDraft[],
    stored: RoutineBlocks,
): RoutineBlocks {
    return exercises.map(({ isCustom, reps, sets, slug, source }) => {
        const { targetReps: _reps, ...kept } =
            source === null ? {} : (stored[source] ?? {});
        const planned = repsOf(reps);
        return {
            ...kept,
            exerciseSlug: slug,
            isCustom,
            sets: Number(sets),
            ...(typeof planned === 'number' && { targetReps: planned }),
        };
    });
}

export function routineExercisesOf(
    blocks: RoutineBlocks,
    names: ExerciseNames,
): readonly ExerciseDraft[] {
    return blocks.map(
        ({ exerciseSlug, isCustom = false, sets, targetReps }, index) => ({
            id: `stored-${String(index)}`,
            isCustom,
            isKept: false,
            name: exerciseNameOf(names, exerciseSlug),
            percent: '',
            reps: targetReps === undefined ? '' : String(targetReps),
            sets: String(sets),
            slug: exerciseSlug,
            source: index,
        }),
    );
}
