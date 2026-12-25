import { describe, expect, it } from 'vitest';
import { type z } from 'zod';

import {
    goalFormSchema,
    goalInputSchema,
    measurementFormSchema,
    updateGoalInputSchema,
} from '~/lib/lifting/schemas';

const EXERCISE_ID = '00000000-0000-4000-8000-000000000001';

function wrongFields(schema: z.ZodType, value: unknown): ReadonlySet<string> {
    const issues = schema.safeParse(value).error?.issues ?? [];
    return new Set(issues.map(({ path }) => path.join('.')));
}

describe('a new goal', () => {
    it.each(['onerepmax', 'rep_pr'] as const)(
        'needs an exercise for %s',
        (kind) => {
            const goal = { kind, targetValue: 10 };
            expect(wrongFields(goalInputSchema, goal)).toEqual(
                new Set(['exerciseId']),
            );
            expect(
                goalInputSchema.safeParse({ ...goal, exerciseId: EXERCISE_ID })
                    .success,
            ).toBe(true);
        },
    );

    it('marks every empty field at once', () => {
        const empty = {
            exerciseId: null,
            targetDate: null,
            targetValue: Number('nothing'),
        };
        expect(wrongFields(goalFormSchema, { ...empty, kind: null })).toEqual(
            new Set(['kind', 'targetValue']),
        );
        expect(
            wrongFields(goalFormSchema, { ...empty, kind: 'onerepmax' }),
        ).toEqual(new Set(['exerciseId', 'targetValue']));
    });

    it('counts reps, workouts and weeks in whole numbers', () => {
        expect(
            wrongFields(goalInputSchema, {
                kind: 'weekly_frequency',
                targetValue: 2.5,
            }),
        ).toEqual(new Set(['targetValue']));
    });

    it('lets an older goal without an exercise change its status', () => {
        expect(
            updateGoalInputSchema.safeParse({
                id: EXERCISE_ID,
                kind: 'onerepmax',
                status: 'paused',
                targetValue: 100,
            }).success,
        ).toBe(true);
    });
});

it('refuses a measurement of 0 and one without a kind', () => {
    expect(
        wrongFields(measurementFormSchema, {
            kind: null,
            notes: '',
            takenAt: new Date(),
            valueNumeric: 0,
        }),
    ).toEqual(new Set(['kind', 'valueNumeric']));
});
