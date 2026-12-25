import { z } from 'zod';

import { type ToolPagesText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolPagesText';
import { type DetailListItem } from '~/components/DetailList';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type AccountPersonalPolicy } from '~/lib/prop-accounts';
import {
    type AccountPendingPayoutCounts,
    accountPendingPayoutCountsSchema,
    personalCapsSchema,
} from '~/lib/prop-calculator/advisor';
import {
    type Dollars,
    dollarsSchema,
    nonNegativeDollarsSchema,
} from '~/lib/prop-calculator/core';

export interface PayoutPlannerStoredAccount {
    readonly cumulativePayout: Dollars | null;
    readonly dashboardFloor: Dollars | null;
    readonly fundedResetsUsed: null | number;
    readonly highestEodBalance: Dollars | null;
    readonly highestIntradayBalance: Dollars | null;
    readonly paidPayoutsSinceLastLiveAccount: null | number;
    readonly pendingPayoutCounts: AccountPendingPayoutCounts;
    readonly policy: AccountPersonalPolicy;
    readonly snapshotOn: string;
    readonly tradingDays: null | number;
}

const countSchema = z.number().int().nonnegative();

const personalPolicySchema = z.strictObject({
    payoutRequestOverride: nonNegativeDollarsSchema.nullable(),
    personalCaps: personalCapsSchema,
    personalDll: nonNegativeDollarsSchema.nullable(),
    retainedCushionRequest: nonNegativeDollarsSchema.nullable(),
}) satisfies z.ZodType<AccountPersonalPolicy>;

const storedAccountSchema = z.strictObject({
    cumulativePayout: nonNegativeDollarsSchema.nullable(),
    dashboardFloor: dollarsSchema.nullable(),
    fundedResetsUsed: countSchema.nullable(),
    highestEodBalance: dollarsSchema.nullable(),
    highestIntradayBalance: dollarsSchema.nullable(),
    paidPayoutsSinceLastLiveAccount: countSchema.nullable(),
    pendingPayoutCounts: accountPendingPayoutCountsSchema,
    policy: personalPolicySchema,
    snapshotOn: z.iso.date(),
    tradingDays: countSchema.nullable(),
}) satisfies z.ZodType<PayoutPlannerStoredAccount>;

const storedAccountTextSchema = z
    .string()
    .transform((text, context) => {
        try {
            const parsed: unknown = JSON.parse(text);
            return parsed;
        } catch {
            context.addIssue({ code: 'custom', message: 'not readable' });
            return z.NEVER;
        }
    })
    .pipe(storedAccountSchema);

export function parseStoredAccount(
    text: null | string,
): null | PayoutPlannerStoredAccount {
    return storedAccountTextSchema.safeParse(text).data ?? null;
}

export function storedAccountRows(
    { format, t }: ToolPagesText,
    stored: PayoutPlannerStoredAccount,
): readonly DetailListItem[] {
    const { personalCaps, personalDll, retainedCushionRequest } = stored.policy;
    const rows: readonly (readonly [string, string, null | string])[] = [
        [
            'snapshot',
            t('payoutPlanner.stored.snapshot'),
            format.date(stored.snapshotOn),
        ],
        [
            'floor',
            t('payoutPlanner.stored.floor'),
            dollarsText(format, stored.dashboardFloor),
        ],
        [
            'highest-eod',
            t('payoutPlanner.stored.highestEod'),
            dollarsText(format, stored.highestEodBalance),
        ],
        [
            'highest-intraday',
            t('payoutPlanner.stored.highestIntraday'),
            dollarsText(format, stored.highestIntradayBalance),
        ],
        [
            'cumulative-payout',
            t('payoutPlanner.stored.cumulativePayout'),
            dollarsText(format, stored.cumulativePayout),
        ],
        [
            'cushion',
            t('payoutPlanner.stored.cushion'),
            dollarsText(format, retainedCushionRequest),
        ],
        [
            'daily-loss',
            t('payoutPlanner.stored.dailyLoss'),
            dollarsText(format, personalDll),
        ],
        [
            'daily-profit',
            t('payoutPlanner.stored.dailyProfit'),
            dollarsText(format, personalCaps.dailyProfitCap),
        ],
        [
            'max-risk',
            t('payoutPlanner.stored.maxRisk'),
            dollarsText(format, personalCaps.maxRiskPerTrade),
        ],
        [
            'max-trades',
            t('payoutPlanner.stored.maxTrades'),
            personalCaps.maxTradesPerDay === null
                ? null
                : String(personalCaps.maxTradesPerDay),
        ],
    ];
    return rows.flatMap(([id, label, value]) =>
        value === null ? [] : { id, label, value },
    );
}

export function storedAccountText(stored: PayoutPlannerStoredAccount): string {
    return JSON.stringify(stored);
}

function dollarsText(
    format: LocaleFormat,
    amount: Dollars | null,
): null | string {
    return amount === null ? null : format.wholeOrCentsCurrency(amount);
}
