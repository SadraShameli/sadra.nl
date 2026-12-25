import { describe, expect, it } from 'vitest';

import { OFFICIAL_PROGRAMS } from '~/lib/lifting/programs/official';
import {
    EMPTY_PROGRAM_DRAFT,
    type ExerciseDraft,
    ExerciseField,
    exerciseProblems,
    programDraftOf,
    programDraftSchema,
    programInputOf,
    repsOf,
} from '~/lib/lifting/programs/ProgramDraft';
import { positionWithin } from '~/lib/lifting/programs/programPosition';
import { isEveryWeekTheSame } from '~/lib/lifting/programs/programWeeks';
import { customProgramInputSchema } from '~/lib/lifting/schemas';
import { type ProgramSchedule } from '~/lib/lifting/types';

const MIXED: ProgramSchedule = {
    weeks: [70, 60].map((percent, index) => ({
        days: [
            {
                blocks: [
                    {
                        backoffPct: percent - 10,
                        backoffSets: 3,
                        exerciseSlug: 'barbell-back-squat',
                        kind: 'topset_backoff',
                        reps: 5,
                        restSeconds: 210,
                        topPct: percent,
                    },
                    {
                        group: [
                            {
                                exerciseSlug: 'leg-extension',
                                kind: 'straight',
                                reps: 12,
                                sets: 3,
                            },
                        ],
                        kind: 'superset',
                        restSeconds: 60,
                    },
                    {
                        exerciseSlug: 'tricep-pushdown',
                        kind: 'straight',
                        reps: '10-15',
                        restSeconds: 120,
                        rpe: 8,
                        sets: 3,
                    },
                ],
                ...(index === 1 && { isDeload: true }),
                name: 'Squat focus',
            },
        ],
        name: index === 1 ? 'Deload' : 'Build 1',
    })),
};

const EXERCISE: ExerciseDraft = {
    id: 'one',
    isCustom: false,
    isKept: false,
    name: 'Pull-Up',
    percent: '',
    reps: '8',
    sets: '3',
    slug: 'pull-up',
    source: null,
};

function daysOf({ weeks }: ProgramSchedule) {
    return weeks.map(({ days }) =>
        days.map(({ blocks, isDeload = false, name }) => ({
            blocks,
            isDeload,
            name,
        })),
    );
}

function savedAgain(schedule: ProgramSchedule) {
    const { sources, values } = programDraftOf(
        {
            category: 'strength',
            description: null,
            name: 'Copy',
            schedule: structuredClone(schedule),
        },
        {},
    );
    const input = programInputOf({ ...values, category: 'strength' }, sources);
    return customProgramInputSchema.parse(input);
}

describe('a program that is opened and saved without a change', () => {
    it.each(OFFICIAL_PROGRAMS)(
        'keeps every set of $slug',
        ({ lengthWeeks, schedule }) => {
            const saved = savedAgain(schedule);
            expect(saved.lengthWeeks).toBe(lengthWeeks);
            expect(daysOf(saved.schedule)).toEqual(daysOf(schedule));
        },
    );

    it('keeps supersets, top sets, rest, effort, light weeks and week names', () => {
        expect(savedAgain(MIXED).schedule).toEqual(MIXED);
    });
});

it('keeps the name of a single week', () => {
    const [week] = MIXED.weeks;
    if (week === undefined) throw new Error('no week');
    expect(savedAgain({ weeks: [week] }).schedule).toEqual({ weeks: [week] });
});

describe('the draft of a program', () => {
    it('starts empty and names what is missing', () => {
        const { error } = programDraftSchema.safeParse(
            EMPTY_PROGRAM_DRAFT.values,
        );
        expect(error?.issues.map(({ path }) => path[0])).toEqual([
            'category',
            'lengthWeeks',
            'name',
            'weeks',
        ]);
    });

    it('repeats the days for each week when all weeks are the same', () => {
        const input = programInputOf(
            {
                category: 'strength',
                description: ' ',
                isSameEveryWeek: true,
                lengthWeeks: 3,
                name: 'Mine',
                weeks: [
                    {
                        days: [
                            {
                                exercises: [{ ...EXERCISE, percent: '72.5' }],
                                id: 'day',
                                isDeload: false,
                                name: '',
                            },
                        ],
                        id: 'week',
                    },
                ],
            },
            [],
        );
        expect(input).toMatchObject({ daysPerWeek: 1, lengthWeeks: 3 });
        expect(input).not.toHaveProperty('description');
        expect(input.schedule.weeks).toHaveLength(3);
        expect(input.schedule.weeks[2]?.days[0]?.blocks).toEqual([
            {
                exerciseSlug: 'pull-up',
                kind: 'straight',
                pct1rm: 72.5,
                reps: 8,
                sets: 3,
            },
        ]);
        expect(customProgramInputSchema.safeParse(input).success).toBe(true);
    });

    it.each([
        ['8', 8],
        ['8-12', '8-12'],
        ['8 – 12', '8-12'],
        ['12-8', null],
        ['0', null],
        ['many', null],
        ['', null],
    ])('reads %s reps as %s', (typed, reps) => {
        expect(repsOf(typed)).toBe(reps);
    });

    it('marks each wrong field of an exercise', () => {
        expect(
            Object.keys(
                exerciseProblems({
                    ...EXERCISE,
                    percent: '200',
                    reps: '',
                    sets: '2.5',
                }),
            ),
        ).toEqual([
            ExerciseField.Sets,
            ExerciseField.Reps,
            ExerciseField.Percent,
        ]);
        expect(exerciseProblems(EXERCISE)).toEqual({});
    });

    it('lets a routine leave the reps open, but takes no range', () => {
        const isRoutine = true;
        expect(
            exerciseProblems({ ...EXERCISE, reps: '' }, { isRoutine }),
        ).toEqual({});
        expect(
            exerciseProblems({ ...EXERCISE, reps: '8-12' }, { isRoutine }),
        ).toHaveProperty(ExerciseField.Reps);
    });
});

describe('the weeks of a program', () => {
    it('knows which programs repeat the same week', () => {
        expect(
            OFFICIAL_PROGRAMS.filter(
                ({ schedule }) => !isEveryWeekTheSame(schedule),
            ).map(({ slug }) => slug),
        ).toEqual(['531-bbb']);
        expect(isEveryWeekTheSame(MIXED)).toBe(false);
    });

    it('keeps a position inside a shorter program', () => {
        expect(positionWithin(MIXED, { day: 1, week: 2 })).toEqual({
            day: 1,
            week: 2,
        });
        expect(positionWithin(MIXED, { day: 4, week: 9 })).toEqual({
            day: 1,
            week: 2,
        });
    });
});
