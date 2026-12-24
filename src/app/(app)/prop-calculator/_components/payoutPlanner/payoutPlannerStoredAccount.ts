import { z } from 'zod';

import { type DetailListItem } from '~/components/DetailList';
import { formatDisplayDate, formatWholeOrCentsCurrency } from '~/lib/format';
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
    stored: PayoutPlannerStoredAccount,
): readonly DetailListItem[] {
    const { personalCaps, personalDll, retainedCushionRequest } = stored.policy;
    const rows: readonly (readonly [string, string, null | string])[] = [
        ['snapshot', 'Snapshot', formatDisplayDate(stored.snapshotOn)],
        ['floor', 'Drawdown floor', dollarsText(stored.dashboardFloor)],
        [
            'highest-eod',
            'Highest end-of-day balance',
            dollarsText(stored.highestEodBalance),
        ],
        [
            'highest-intraday',
            'Highest intraday balance',
            dollarsText(stored.highestIntradayBalance),
        ],
        [
            'cumulative-payout',
            'Payouts received',
            dollarsText(stored.cumulativePayout),
        ],
        [
            'cushion',
            'Your retained cushion',
            dollarsText(retainedCushionRequest),
        ],
        ['daily-loss', 'Your daily loss limit', dollarsText(personalDll)],
        [
            'daily-profit',
            'Your daily profit cap',
            dollarsText(personalCaps.dailyProfitCap),
        ],
        [
            'max-risk',
            'Your risk per trade cap',
            dollarsText(personalCaps.maxRiskPerTrade),
        ],
        [
            'max-trades',
            'Your trades a day cap',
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

function dollarsText(amount: Dollars | null): null | string {
    return amount === null ? null : formatWholeOrCentsCurrency(amount);
}
