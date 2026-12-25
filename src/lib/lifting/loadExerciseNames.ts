import 'server-only';

import { caller } from '~/trpc/server';

import { type ExerciseNames, exerciseNamesOf } from './exerciseNames';
import { loadOfficialExercises } from './OfficialCatalog';

const EXERCISE_LIMIT = 500;

export async function loadExerciseNames(): Promise<ExerciseNames> {
    return exerciseNamesOf(
        await caller.lifting.exercise.list({ limit: EXERCISE_LIMIT }),
    );
}

export async function loadOfficialExerciseNames(): Promise<ExerciseNames> {
    const { rows } = await loadOfficialExercises();
    return exerciseNamesOf(rows);
}
