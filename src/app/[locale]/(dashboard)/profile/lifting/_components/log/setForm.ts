import { z } from 'zod';

import { type SetUnits } from '~/app/[locale]/(dashboard)/profile/lifting/_components/setText';
import { errorText } from '~/lib/i18n/ErrorText';
import { ClockDuration, DistanceUnit, WeightUnit } from '~/lib/lifting/format';
import { type RouterOutputs } from '~/trpc/react';

export type LoggedSet = NonNullable<
    RouterOutputs['lifting']['workout']['getActive']
>['exercises'][number]['sets'][number];

export type SetFormValues = z.infer<typeof setFormSchema>;

export type SetValues = Pick<
    LoggedSet,
    'distanceM' | 'durationS' | 'reps' | 'rir' | 'rpe' | 'tempo' | 'weightKg'
>;

const MAX_WEIGHT = 5000;
const MAX_REPS = 1000;
const MAX_DISTANCE = 100_000;
const MAX_EFFORT = 10;
const WEIGHT_DIGITS = 2;
const DISTANCE_DIGITS = 3;
const TEMPO_PATTERN = /^\d-\d-\d-\d$/u;

export const setFormSchema = z.object({
    distance: numberTextSchema({ max: MAX_DISTANCE }),
    duration: z
        .string()
        .refine((text) => text === '' || ClockDuration.read(text) !== null, {
            error: errorText('lifting.durationFormat'),
        }),
    reps: numberTextSchema({ isWhole: true, max: MAX_REPS }),
    rir: numberTextSchema({
        error: errorText('lifting.rirRange'),
        max: MAX_EFFORT,
    }),
    rpe: numberTextSchema({
        error: errorText('lifting.rpeRange'),
        max: MAX_EFFORT,
        min: 1,
    }),
    tempo: z
        .string()
        .trim()
        .refine((text) => text === '' || TEMPO_PATTERN.test(text), {
            error: errorText('lifting.tempoFormat'),
        }),
    weight: numberTextSchema({ max: MAX_WEIGHT }),
});

export function setFormValuesOf(
    set: SetValues,
    { unitDistance, unitWeight }: SetUnits,
): SetFormValues {
    return {
        distance: writtenNumber(
            set.distanceM &&
                DistanceUnit.toDisplay(set.distanceM, unitDistance),
            DISTANCE_DIGITS,
        ),
        duration: set.durationS ? ClockDuration.write(set.durationS) : '',
        reps: writtenNumber(set.reps, 0),
        rir: writtenNumber(set.rir),
        rpe: writtenNumber(set.rpe),
        tempo: set.tempo ?? '',
        weight: writtenNumber(
            set.weightKg && WeightUnit.toDisplay(set.weightKg, unitWeight),
        ),
    };
}

export function setValuesOf(
    values: SetFormValues,
    stored: SetValues,
    units: SetUnits,
): SetValues {
    const shown = setFormValuesOf(stored, units);
    return {
        distanceM:
            values.distance === shown.distance
                ? stored.distanceM
                : positive(values.distance, (distance) =>
                      DistanceUnit.fromDisplay(distance, units.unitDistance),
                  ),
        durationS:
            values.duration === shown.duration
                ? stored.durationS
                : positive(String(ClockDuration.read(values.duration) ?? 0)),
        reps: positive(values.reps),
        rir: values.rir === '' ? null : Number(values.rir),
        rpe: positive(values.rpe),
        tempo: values.tempo === '' ? null : values.tempo,
        weightKg:
            values.weight === shown.weight
                ? stored.weightKg
                : positive(values.weight, (weight) =>
                      WeightUnit.fromDisplay(weight, units.unitWeight),
                  ),
    };
}

function numberProblem(
    number: number,
    {
        isWhole,
        max,
        min,
    }: {
        readonly isWhole: boolean;
        readonly max: number;
        readonly min: number;
    },
): null | string {
    if (Number.isNaN(number)) return errorText('validation.enterNumber');
    if (number < min) return errorText('validation.atLeast', { min });
    if (number > max) return errorText('validation.atMost', { max });
    return isWhole && !Number.isSafeInteger(number)
        ? errorText('validation.enterWholeNumber')
        : null;
}

function numberTextSchema({
    error,
    isWhole = false,
    max,
    min = 0,
}: {
    readonly error?: string;
    readonly isWhole?: boolean;
    readonly max: number;
    readonly min?: number;
}) {
    return z.string().superRefine((text, context) => {
        const problem = numberProblem(Number(text), { isWhole, max, min });
        if (text !== '' && problem !== null)
            context.addIssue({ code: 'custom', message: error ?? problem });
    });
}

function positive(
    text: string,
    convert: (value: number) => number = (value) => value,
): null | number {
    const number = Number(text);
    return number > 0 ? convert(number) : null;
}

function writtenNumber(
    value: null | number,
    fractionDigits = WEIGHT_DIGITS,
): string {
    return value === null ? '' : String(Number(value.toFixed(fractionDigits)));
}
