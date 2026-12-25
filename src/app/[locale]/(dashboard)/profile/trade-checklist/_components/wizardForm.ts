import { z } from 'zod';

import type { Answers, BiasDirection } from '~/lib/trading/types';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    accountTypeSchema,
    answersSchema,
    biasDirectionSchema,
    dayTypeSchema,
    displacementDirectionSchema,
    dolTypeSchema,
    setupTypeSchema,
} from '~/lib/schemas/trading';

export type WizardValues = z.input<typeof wizardSchema>;

type BiasAnswers = Pick<
    WizardValues['bias'],
    'daily' | 'fifteenMin' | 'fourHour' | 'oneHour' | 'weekly'
>;

const HIGHER_TIMEFRAMES = ['weekly', 'daily', 'fourHour'] as const;

const LOWER_TIMEFRAMES = ['oneHour', 'fifteenMin'] as const;

const directionSchema = biasDirectionSchema.nullable();

const shape = answersSchema.shape;

const noSlippageSchema = z.nan().transform(() => 0);

const slippageSchema = noSlippageSchema.or(
    z.number().min(0, errorText('validation.atLeast', { min: 0 })),
);

export const wizardSchema = z.object({
    bias: z
        .object({
            conviction: shape.bias.shape.conviction,
            daily: directionSchema,
            fifteenMin: directionSchema,
            fourHour: directionSchema,
            oneHour: directionSchema,
            weekly: directionSchema,
        })
        .transform((bias, context): Answers['bias'] => {
            for (const timeframe of askedTimeframes(bias)) {
                if (bias[timeframe] !== null) continue;
                context.addIssue({
                    code: 'custom',
                    message: errorText('validation.pickOne'),
                    path: [timeframe],
                });
            }
            return {
                conviction: bias.conviction,
                daily: bias.daily ?? 'unclear',
                fifteenMin: bias.fifteenMin ?? 'unclear',
                fourHour: bias.fourHour ?? 'unclear',
                oneHour: bias.oneHour ?? 'unclear',
                weekly: bias.weekly ?? 'unclear',
            };
        }),
    context: shape.context.extend({ accountType: chosen(accountTypeSchema) }),
    dol: shape.dol.extend({
        distanceR: positiveNumber(),
        type: chosen(dolTypeSchema),
    }),
    entry: shape.entry,
    finals: shape.finals,
    mental: shape.mental,
    rr: z.object({
        slippageR: slippageSchema,
        targetR: positiveNumber(),
    }),
    sl: shape.sl,
    state: z.object({
        dayType: chosen(dayTypeSchema),
        displacement: chosen(displacementDirectionSchema),
        opposingSweep: shape.state.shape.opposingSweep,
        setupType: chosen(setupTypeSchema),
    }),
});

export function askedTimeframes(
    bias: BiasAnswers,
): readonly (keyof BiasAnswers)[] {
    const isHigherUnclear = HIGHER_TIMEFRAMES.every(
        (timeframe) => bias[timeframe] === ('unclear' satisfies BiasDirection),
    );
    return isHigherUnclear
        ? [...HIGHER_TIMEFRAMES, ...LOWER_TIMEFRAMES]
        : HIGHER_TIMEFRAMES;
}

export function emptyWizard(windowId: null | string): WizardValues {
    return {
        bias: {
            conviction: 5,
            daily: null,
            fifteenMin: null,
            fourHour: null,
            oneHour: null,
            weekly: null,
        },
        context: { accountType: null, windowId, windowQuotaUsed: false },
        dol: {
            bothSided: false,
            distanceR: NaN,
            singular: false,
            type: null,
        },
        entry: { confluences: [], onFvg: true },
        finals: { dolAlreadyTaken: false, notes: '', overExtended: false },
        mental: {
            boredomHunt: false,
            distracted: false,
            hesitation: false,
            revengeOrFomo: false,
        },
        rr: { slippageR: NaN, targetR: NaN },
        sl: { bb: false, ob: false, swing: false },
        state: {
            dayType: null,
            displacement: null,
            opposingSweep: false,
            setupType: null,
        },
    };
}

function chosen<Value>(schema: z.ZodType<Value, Value>) {
    return schema.nullable().transform((value, context): Value => {
        if (value !== null) return value;
        context.addIssue({
            code: 'custom',
            message: errorText('validation.pickOne'),
        });
        return z.NEVER;
    });
}

function positiveNumber() {
    const error = errorText('validation.enterPositiveNumber');
    return z.number({ error }).positive({ error });
}
