import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import { type Dollars, dollarsSchema } from '~/lib/prop-calculator/core';

export const positiveDollarsSchema = dollarsSchema.refine(
    (amount) => amount > 0,
    { error: errorText('propEngine.policy.moreThanZero') },
);

export interface PersonalCaps {
    readonly dailyProfitCap: Dollars | null;
    readonly maxRiskPerTrade: Dollars | null;
    readonly maxTradesPerDay: null | number;
}

export const NO_PERSONAL_CAPS: PersonalCaps = {
    dailyProfitCap: null,
    maxRiskPerTrade: null,
    maxTradesPerDay: null,
};

export const personalCapsSchema = z.strictObject({
    dailyProfitCap: positiveDollarsSchema.nullable(),
    maxRiskPerTrade: positiveDollarsSchema.nullable(),
    maxTradesPerDay: z.number().int().positive().nullable(),
}) satisfies z.ZodType<PersonalCaps>;
