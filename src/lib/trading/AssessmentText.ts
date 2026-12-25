import { z } from 'zod';

import type { AssessmentResult, ComponentScore } from '~/lib/schemas/trading';

import { KeyedTextCodec, writeKeyedText } from '~/lib/i18n/KeyedText';
import {
    type MessageKey,
    type TextContext,
    type Translator,
} from '~/lib/i18n/Translator';

import { liquidityLabel } from './labels';
import { BIAS_DIRECTION_VALUES } from './types';

type AssessmentTextArguments<Key extends ReasonKey> = Parameters<
    typeof reasonsTranslator<Key>
>;

type ChecklistText = Pick<TextContext<'tradeChecklist'>, 't'>;

type ReasonKey = MessageKey<'tradeChecklist.reasons'>;

const ASSESSMENT_TEXT_PREFIX = 'assessment-text:';

const LIST_SEPARATOR = ', ';

const storedValueSchema = z.union([z.number(), z.string()]);

const assessmentTextCodec = new KeyedTextCodec(
    ASSESSMENT_TEXT_PREFIX,
    storedValueSchema,
);

export const MENTAL_FLAG_KEYS = [
    'hesitation',
    'boredomHunt',
    'revengeOrFomo',
    'distracted',
] as const;

const biasDirectionSchema = z.enum(BIAS_DIRECTION_VALUES);

const mentalFlagSchema = z.enum(MENTAL_FLAG_KEYS);

const CODE_LABELS: ReadonlyMap<
    string,
    (text: ChecklistText, code: string) => string
> = new Map([
    ['confluences', liquidityLabel],
    [
        'direction',
        ({ t }, code) =>
            t(`reasons.directions.${biasDirectionSchema.parse(code)}`),
    ],
    [
        'flags',
        ({ t }, code) => t(`reasons.flags.${mentalFlagSchema.parse(code)}`),
    ],
    ['liquidity', liquidityLabel],
]);

export function assessmentText<Key extends ReasonKey>(
    ...[key, values]: AssessmentTextArguments<Key>
): string {
    return assessmentTextCodec.encode(key, values);
}

export function codeList(codes: readonly string[]): string {
    return codes.join(LIST_SEPARATOR);
}

export function mapAssessmentTexts(
    result: AssessmentResult,
    write: (reason: string) => string,
): AssessmentResult {
    const { componentScores } = result;
    const noted = (score: ComponentScore): ComponentScore => ({
        ...score,
        note: write(score.note),
    });
    return {
        ...result,
        componentScores: {
            bias: noted(componentScores.bias),
            context: noted(componentScores.context),
            dol: noted(componentScores.dol),
            entry: noted(componentScores.entry),
            mental: noted(componentScores.mental),
            rr: noted(componentScores.rr),
            sl: noted(componentScores.sl),
            state: noted(componentScores.state),
        },
        improvements: result.improvements.map((reason) => write(reason)),
        redFlags: result.redFlags.map((reason) => write(reason)),
        strengths: result.strengths.map((reason) => write(reason)),
        weaknesses: result.weaknesses.map((reason) => write(reason)),
    };
}

export function readAssessmentText(
    text: ChecklistText,
    stored: string,
): string {
    const match = assessmentTextCodec.find(stored);
    if (match === null) return stored;
    const written = Object.entries(match.values).map(([name, value]) => [
        name,
        labelled(text, name, value),
    ]);
    return writeKeyedText(
        text.t,
        `reasons.${match.key}`,
        Object.fromEntries(written),
    );
}

function labelled(
    text: ChecklistText,
    name: string,
    value: number | string,
): number | string {
    const labelOf = CODE_LABELS.get(name);
    return labelOf === undefined || typeof value === 'number'
        ? value
        : value
              .split(LIST_SEPARATOR)
              .map((code) => labelOf(text, code))
              .join(LIST_SEPARATOR);
}

export declare const reasonsTranslator: Translator<'tradeChecklist.reasons'>;
