import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    exerciseNameOf,
    type ExerciseNames,
} from '~/lib/lifting/exerciseNames';
import {
    type CustomProgramInput,
    programCategorySchema,
} from '~/lib/lifting/schemas';
import {
    type ProgramBlock,
    type ProgramCategory,
    type ProgramDay,
    type ProgramSchedule,
} from '~/lib/lifting/types';
import { formBoundedNumberSchema } from '~/lib/schemas/formNumber';
import { formNameSchema, tooLongText } from '~/lib/schemas/formText';

import { exerciseSlugsOf } from './programLifts';
import { isEveryWeekTheSame } from './programWeeks';

export const MOST_DAYS = 7;
export const MOST_WEEKS = 52;

const DESCRIPTION_LIMIT = 2000;
const HEAVIEST_PERCENT = 150;
const MOST_REPS = 100;
const MOST_SETS = 20;
const LIST_SEPARATOR = ' + ';
const REPS = /^\d+$/u;
const REPS_RANGE = /^(?<from>\d+)\s*[-–]\s*(?<to>\d+)$/u;

export enum ExerciseField {
    Percent = 'percent',
    Reps = 'reps',
    Sets = 'sets',
}

export interface DayDraft {
    readonly exercises: readonly ExerciseDraft[];
    readonly id: string;
    readonly isDeload: boolean;
    readonly name: string;
}

export interface ExerciseDraft {
    readonly id: string;
    readonly isCustom: boolean;
    readonly isKept: boolean;
    readonly name: string;
    readonly percent: string;
    readonly reps: string;
    readonly sets: string;
    readonly slug: string;
    readonly source: null | number;
}

export type ExerciseProblems = Readonly<Partial<Record<ExerciseField, string>>>;

export interface LoadedProgramDraft {
    readonly sources: readonly ProgramBlock[];
    readonly values: ProgramDraft;
}

export interface ProgramDraft {
    category: '' | ProgramCategory;
    description: string;
    isSameEveryWeek: boolean;
    lengthWeeks: number;
    name: string;
    weeks: readonly WeekDraft[];
}

export interface WeekDraft {
    readonly days: readonly DayDraft[];
    readonly id: string;
    readonly name?: string;
}

interface StoredProgram {
    readonly category: ProgramCategory;
    readonly description: null | string;
    readonly name: string;
    readonly schedule: ProgramSchedule;
}

export const EMPTY_PROGRAM_DRAFT: LoadedProgramDraft = {
    sources: [],
    values: {
        category: '',
        description: '',
        isSameEveryWeek: true,
        lengthWeeks: NaN,
        name: '',
        weeks: [
            {
                days: [
                    { exercises: [], id: 'day-1', isDeload: false, name: '' },
                ],
                id: 'week-1',
            },
        ],
    },
};

export const programDraftSchema = z.object({
    category: programCategorySchema
        .or(z.literal(''))
        .refine((category) => category !== '', {
            error: errorText('validation.pickOne'),
        }),
    description: z
        .string()
        .max(DESCRIPTION_LIMIT, { error: tooLongText(DESCRIPTION_LIMIT) }),
    isSameEveryWeek: z.boolean(),
    lengthWeeks: formBoundedNumberSchema({
        isInteger: true,
        max: MOST_WEEKS,
        min: 1,
    }),
    name: formNameSchema(128),
    weeks: z
        .custom<readonly WeekDraft[]>()
        .refine((weeks) => weeks.every((week) => !hasWeekProblem(week)), {
            error: errorText('lifting.programDaysIncomplete'),
        }),
});

export function exerciseProblems(
    { isKept, percent, reps, sets }: ExerciseDraft,
    { isRoutine = false }: { readonly isRoutine?: boolean } = {},
): ExerciseProblems {
    if (isKept) return {};
    const plannedReps = repsOf(reps);
    const areRepsKnown = isRoutine
        ? reps.trim() === '' || typeof plannedReps === 'number'
        : plannedReps !== null;
    return {
        ...(!isWithin(sets, 1, MOST_SETS, true) && {
            [ExerciseField.Sets]: errorText('lifting.setsBetween', {
                max: MOST_SETS,
            }),
        }),
        ...(!areRepsKnown && {
            [ExerciseField.Reps]: errorText(
                isRoutine
                    ? 'validation.enterWholeNumber'
                    : 'lifting.repsFormat',
            ),
        }),
        ...(percent.trim() !== '' &&
            !isWithin(percent, 1, HEAVIEST_PERCENT, false) && {
                [ExerciseField.Percent]: errorText('lifting.percentBetween', {
                    max: HEAVIEST_PERCENT,
                }),
            }),
    };
}

export function hasExerciseProblem(problems: ExerciseProblems): boolean {
    return Object.keys(problems).length > 0;
}

export function hasWeekProblem({ days }: WeekDraft): boolean {
    return (
        days.length === 0 ||
        days.some(
            ({ exercises }) =>
                exercises.length === 0 ||
                exercises.some((exercise) =>
                    hasExerciseProblem(exerciseProblems(exercise)),
                ),
        )
    );
}

export function programDraftOf(
    program: StoredProgram,
    names: ExerciseNames,
): LoadedProgramDraft {
    const { schedule } = program;
    const isSameEveryWeek =
        schedule.weeks.length === 1 || isEveryWeekTheSame(schedule);
    const shownWeeks = isSameEveryWeek
        ? schedule.weeks.slice(0, 1)
        : schedule.weeks;
    const sources: ProgramBlock[] = [];
    const weeks = shownWeeks.map(({ days, name }, week): WeekDraft => ({
        days: days.map((day, index) => {
            const id = `week-${String(week + 1)}-day-${String(index + 1)}`;
            return {
                exercises: day.blocks.map((block, position) => {
                    sources.push(block);
                    return exerciseDraftOf(
                        block,
                        `${id}-${String(position)}`,
                        sources.length - 1,
                        names,
                    );
                }),
                id,
                isDeload: day.isDeload === true,
                name: day.name,
            };
        }),
        id: `week-${String(week + 1)}`,
        name:
            !isSameEveryWeek || schedule.weeks.length === 1 ? name : undefined,
    }));
    return {
        sources,
        values: {
            category: program.category,
            description: program.description ?? '',
            isSameEveryWeek,
            lengthWeeks: schedule.weeks.length,
            name: program.name,
            weeks,
        },
    };
}

export function programInputOf(
    draft: ProgramDraft & { readonly category: ProgramCategory },
    sources: readonly ProgramBlock[],
): CustomProgramInput {
    const [everyWeek] = draft.weeks;
    const drafts =
        everyWeek !== undefined && draft.isSameEveryWeek
            ? Array.from({ length: draft.lengthWeeks }, () => ({
                  ...everyWeek,
                  name: draft.lengthWeeks === 1 ? everyWeek.name : undefined,
              }))
            : draft.weeks;
    const weeks = drafts.map(({ days, name }) => ({
        days: days.map((day): ProgramDay => ({
            blocks: day.exercises.map((exercise) => blockOf(exercise, sources)),
            ...(day.isDeload && { isDeload: true }),
            name: day.name.trim(),
        })),
        ...(name !== undefined && { name }),
    }));
    return {
        category: draft.category,
        daysPerWeek: Math.max(...weeks.map(({ days }) => days.length)),
        ...(draft.description.trim() !== '' && {
            description: draft.description.trim(),
        }),
        lengthWeeks: weeks.length,
        name: draft.name,
        schedule: { weeks },
    };
}

export function repsOf(typed: string): null | number | string {
    const reps = typed.trim();
    if (REPS.test(reps))
        return isWithin(reps, 1, MOST_REPS, true) ? Number(reps) : null;
    const range = REPS_RANGE.exec(reps)?.groups;
    if (range?.from === undefined || range.to === undefined) return null;
    const isOrdered =
        isWithin(range.from, 1, MOST_REPS, true) &&
        isWithin(range.to, Number(range.from), MOST_REPS, true);
    return isOrdered ? `${range.from}-${range.to}` : null;
}

function blockOf(
    { isKept, percent, reps, sets, slug, source }: ExerciseDraft,
    sources: readonly ProgramBlock[],
): ProgramBlock {
    const stored = source === null ? undefined : sources[source];
    if (isKept && stored !== undefined) return stored;
    const { pct1rm: _percent, ...rest } =
        stored?.kind === 'straight' ? stored : {};
    return {
        ...rest,
        exerciseSlug: slug,
        kind: 'straight',
        ...(percent.trim() !== '' && { pct1rm: Number(percent) }),
        reps: repsOf(reps) ?? reps.trim(),
        sets: Number(sets),
    };
}

function exerciseDraftOf(
    block: ProgramBlock,
    id: string,
    source: number,
    names: ExerciseNames,
): ExerciseDraft {
    const [slug = ''] = exerciseSlugsOf(block);
    const shared = {
        id,
        isCustom: false,
        name: exerciseSlugsOf(block)
            .map((each) => exerciseNameOf(names, each))
            .join(LIST_SEPARATOR),
        slug,
        source,
    };
    return block.kind === 'straight'
        ? {
              ...shared,
              isKept: false,
              percent: block.pct1rm === undefined ? '' : String(block.pct1rm),
              reps: String(block.reps),
              sets: String(block.sets),
          }
        : { ...shared, isKept: true, percent: '', reps: '', sets: '' };
}

function isWithin(
    typed: string,
    min: number,
    max: number,
    isWhole: boolean,
): boolean {
    const value = Number(typed);
    return (
        typed.trim() !== '' &&
        value >= min &&
        value <= max &&
        (!isWhole || Number.isSafeInteger(value))
    );
}
