import { z } from 'zod';

import {
    answersSchema,
    componentScoreSchema,
    executionDeviationSchema,
    prepChecksSchema,
    timeWindowSchema,
    type TradingPlanConfig,
    tradingPlanConfigSchema,
} from '~/lib/schemas/trading';
import {
    type DailyPreparationRow,
    tradeAssessmentRowSchema,
} from '~/lib/schemas/tradingRows';
import { DEFAULT_PLAN } from '~/lib/trading/defaults';
import {
    type PartialAssessmentDetails,
    type StoredAssessment,
} from '~/lib/trading/storedAssessment';
import {
    type ExecutionDeviation,
    PREP_CHECK_KEYS,
    type PrepCheckKey,
    type PrepChecks,
    type TradeAssessmentRow,
    type TradingPlanRow,
    WEIGHT_CATEGORY_VALUES,
} from '~/lib/trading/types';

type AssessmentDetails = z.infer<typeof assessmentDetailsSchema>;

type Unparsed<Row, Key extends keyof Row> = Omit<Row, Key> &
    Record<Key, unknown>;

const assessmentDetailsSchema = z.object({
    answers: answersSchema,
    executionDeviations: z.array(executionDeviationSchema).nullable(),
    planSnapshot: tradingPlanConfigSchema,
    result: tradeAssessmentRowSchema.shape.result,
});

const fieldsSchema = z.record(z.string(), z.unknown());
const reasonSchema = z.string();
const textsSchema = z.array(reasonSchema);
const windowsSchema = z.array(timeWindowSchema);
const checkedSchema = z.boolean();

export function readAssessmentDetails(
    stored: Readonly<Record<keyof AssessmentDetails, unknown>>,
): AssessmentDetails | PartialAssessmentDetails {
    const parsed = assessmentDetailsSchema.safeParse(stored);
    return parsed.success ? parsed.data : partialDetailsOf(stored);
}

export function readExecutionDeviations(
    stored: unknown,
): ExecutionDeviation[] | null {
    return readOr(
        assessmentDetailsSchema.shape.executionDeviations,
        stored,
        null,
    );
}

export function readOpenPrepChecks(stored: unknown): PrepCheckKey[] {
    const checks = readFields(stored);
    return PREP_CHECK_KEYS.filter(
        (key) => !readOr(checkedSchema, checks[key], false),
    );
}

export function readStoredAssessment(
    row: Unparsed<TradeAssessmentRow, keyof AssessmentDetails>,
): StoredAssessment {
    return { ...row, ...readAssessmentDetails(row) };
}

export function readStoredPlan(
    row: Unparsed<TradingPlanRow, 'config'>,
): TradingPlanRow {
    const parsed = tradingPlanConfigSchema.safeParse(row.config);
    if (parsed.success) return { ...row, config: parsed.data };
    const stored = readFields(row.config);
    const shape = tradingPlanConfigSchema.shape;
    const defaultedSections: (keyof TradingPlanConfig)[] = [];
    const sectionOf = <Key extends keyof TradingPlanConfig>(
        key: Key,
        schema: z.ZodType<TradingPlanConfig[Key]>,
    ): TradingPlanConfig[Key] => {
        const section = schema.safeParse(stored[key]);
        if (section.success) return section.data;
        defaultedSections.push(key);
        return DEFAULT_PLAN[key];
    };
    const config: TradingPlanConfig = {
        knockouts: sectionOf('knockouts', shape.knockouts),
        risk: sectionOf('risk', shape.risk),
        setup: sectionOf('setup', shape.setup),
        weights: sectionOf('weights', shape.weights),
        windows: sectionOf('windows', shape.windows),
    };
    return { ...row, config, defaultedSections };
}

export function readStoredPreparation(
    row: Unparsed<DailyPreparationRow, 'checks'>,
): DailyPreparationRow {
    const parsed = prepChecksSchema.safeParse(row.checks);
    return parsed.success
        ? { ...row, checks: parsed.data }
        : {
              ...row,
              checks: readPrepChecks(row.checks),
              hasUnreadableChecks: true,
          };
}

function partialDetailsOf(
    stored: Readonly<Record<keyof AssessmentDetails, unknown>>,
): PartialAssessmentDetails {
    const answers = readFields(stored.answers);
    const result = readFields(stored.result);
    const messages = readFields(result.messages);
    const reasonOf = (sentence: string): string =>
        readOr(reasonSchema, messages[sentence], sentence);
    const readReasons = (reasons: unknown): string[] =>
        readOr(textsSchema, reasons, []).map((reason) => reasonOf(reason));
    const shape = answersSchema.shape;
    return {
        answers: {
            bias: readOr(shape.bias, answers.bias, null),
            context: readOr(shape.context, answers.context, null),
            dol: readOr(shape.dol, answers.dol, null),
            entry: readOr(shape.entry, answers.entry, null),
            finals: readOr(shape.finals, answers.finals, null),
            mental: readOr(shape.mental, answers.mental, null),
            rr: readOr(shape.rr, answers.rr, null),
            sl: readOr(shape.sl, answers.sl, null),
            state: readOr(shape.state, answers.state, null),
        },
        executionDeviations: readExecutionDeviations(
            stored.executionDeviations,
        ),
        hasUnreadableDetails: true,
        planSnapshot: {
            windows: readOr(
                windowsSchema,
                readFields(stored.planSnapshot).windows,
                [],
            ),
        },
        result: {
            componentScores: readComponentScores(
                result.componentScores,
                reasonOf,
            ),
            redFlags: readReasons(result.redFlags),
            strengths: readReasons(result.strengths),
            weaknesses: readReasons(result.weaknesses),
        },
    };
}

function readComponentScores(
    stored: unknown,
    reasonOf: (sentence: string) => string,
): PartialAssessmentDetails['result']['componentScores'] {
    const scores = readFields(stored);
    return Object.fromEntries(
        WEIGHT_CATEGORY_VALUES.flatMap((category) => {
            const score = componentScoreSchema.safeParse(scores[category]);
            return score.success
                ? [
                      [
                          category,
                          { ...score.data, note: reasonOf(score.data.note) },
                      ],
                  ]
                : [];
        }),
    );
}

function readFields(stored: unknown): Readonly<Record<string, unknown>> {
    return readOr(fieldsSchema, stored, {});
}

function readOr<T, Fallback>(
    schema: z.ZodType<T>,
    stored: unknown,
    fallback: Fallback,
): Fallback | T {
    const parsed = schema.safeParse(stored);
    return parsed.success ? parsed.data : fallback;
}

function readPrepChecks(stored: unknown): PrepChecks {
    const checks = readFields(stored);
    const isDone = (key: PrepCheckKey): boolean =>
        readOr(checkedSchema, checks[key], false);
    return {
        accountRiskReset: isDone('accountRiskReset'),
        economicEventsChecked: isDone('economicEventsChecked'),
        htfBiasConfirmed: isDone('htfBiasConfirmed'),
        journalReviewed: isDone('journalReviewed'),
        keyLevelsMarked: isDone('keyLevelsMarked'),
        mentalCheckIn: isDone('mentalCheckIn'),
        setupPlanWritten: isDone('setupPlanWritten'),
    };
}
