import { createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

import {
    answersSchema,
    executionDeviationSchema,
    outcomeSchema,
    prepChecksSchema,
    storedAssessmentResultSchema,
    type TradingPlanConfig,
    tradingPlanConfigSchema,
} from '~/lib/schemas/trading';
import { mapAssessmentTexts } from '~/lib/trading/AssessmentText';
import {
    dailyPreparations,
    tradeAssessments,
    tradingPlans,
} from '~/server/db/schemas/trading';

export const tradingPlanRowSchema = createSelectSchema(tradingPlans, {
    config: tradingPlanConfigSchema,
});

export type TradingPlanRow = z.infer<typeof tradingPlanRowSchema> & {
    readonly defaultedSections?: readonly (keyof TradingPlanConfig)[];
};

export const tradeAssessmentRowSchema = createSelectSchema(tradeAssessments, {
    answers: answersSchema,
    executionDeviations: z.array(executionDeviationSchema).nullable(),
    outcome: outcomeSchema.nullable(),
    planSnapshot: tradingPlanConfigSchema,
    result: storedAssessmentResultSchema.transform(
        ({ messages = {}, ...result }) =>
            mapAssessmentTexts(
                result,
                (sentence) => messages[sentence] ?? sentence,
            ),
    ),
});

export type TradeAssessmentRow = z.infer<typeof tradeAssessmentRowSchema>;

export const dailyPreparationRowSchema = createSelectSchema(dailyPreparations, {
    checks: prepChecksSchema,
});

export type DailyPreparationRow = z.infer<typeof dailyPreparationRowSchema> & {
    readonly hasUnreadableChecks?: true;
};
