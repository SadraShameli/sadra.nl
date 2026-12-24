import { describe, expect, it } from 'vitest';
import { type z } from 'zod';

import {
    rulebookFormSchema,
    rulebookToFormValues,
    TEXT_FIELDS,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/rulebook/rulebookFormValues';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale, LOCALES } from '~/lib/i18n/Locale';
import {
    AccountStage,
    AccountTracking,
    BankrollTransferKind,
    DashboardBalanceConvention,
    INT4_MAX,
    INT4_MIN,
    nonNegativeUsdCentsSchema,
    PayoutStatus,
    personalRulesSchema,
    positiveUsdCentsSchema,
    SnapshotSource,
    usdCentsSchema,
} from '~/lib/prop-accounts';
import {
    csvIssues,
    previewAccountCsv,
    previewSnapshotCsv,
} from '~/lib/prop-accounts/csv';
import { NO_PLAN_OPT_INS } from '~/lib/prop-calculator';
import { DEFAULT_RULEBOOK } from '~/lib/prop-calculator/advisor';
import { isRecord } from '~/lib/prop-calculator/advisor/Rulebook';
import {
    bankrollTransferCreateSchema,
    payoutCreateSchema,
    snapshotCreateSchema,
} from '~/lib/schemas/propAccounts';

const ZOD_TEXT = /Too (?:big|small)|expected|Invalid input|error-text:/u;
const TYPED = ['0', '-1', '1.5', '0.001', '999999999', '99999999999999999999'];
const ACCOUNT_ID = '11111111-1111-4111-8111-111111111111';
const DAY = '2026-10-01';

function merge(base: unknown, changes: unknown): unknown {
    if (!isRecord(base) || !isRecord(changes)) return changes;
    return {
        ...base,
        ...Object.fromEntries(
            Object.entries(changes).map(([key, value]) => [
                key,
                merge(base[key], value),
            ]),
        ),
    };
}

function messagesOf(
    locale: Locale,
    schema: z.ZodType,
    input: unknown,
): readonly string[] {
    const translate = errorTextIn(locale);
    return (schema.safeParse(input).error?.issues ?? []).map((issue) =>
        translate(issue.message),
    );
}

function withText(name: string, text: string): unknown {
    const nested = name
        .split('.')
        .reduceRight<unknown>((value, segment) => ({ [segment]: value }), text);
    return merge(rulebookToFormValues(DEFAULT_RULEBOOK), nested);
}

describe('the messages of the number schemas', () => {
    it.each(LOCALES)(
        'explain every refused rulebook number in %s without Zod text',
        (locale) => {
            let refused = 0;
            for (const name of Object.keys(TEXT_FIELDS)) {
                for (const text of [...TYPED, '0.2, 0.2, 0.2, 0.2, 0.2']) {
                    const messages = messagesOf(
                        locale,
                        rulebookFormSchema,
                        withText(name, text),
                    );
                    refused += messages.length;
                    for (const message of messages) {
                        expect(message, `${name} ${text}`).not.toMatch(
                            ZOD_TEXT,
                        );
                    }
                }
            }
            expect(refused).toBeGreaterThan(Object.keys(TEXT_FIELDS).length);
        },
    );

    it('name money bounds in dollars, never in cents', () => {
        const cases: readonly [z.ZodType, number, string, string][] = [
            [
                positiveUsdCentsSchema,
                0,
                'Vul een bedrag boven $\u{A0}0 in',
                'Enter an amount above $0',
            ],
            [
                nonNegativeUsdCentsSchema,
                -1,
                'Vul een bedrag van minstens $\u{A0}0 in',
                'Enter an amount of at least $0',
            ],
            [
                usdCentsSchema,
                INT4_MAX + 1,
                'Vul een bedrag van hoogstens $\u{A0}21.474.836,47 in',
                'Enter an amount of at most $21,474,836.47',
            ],
            [
                usdCentsSchema,
                INT4_MIN - 1,
                'Vul een bedrag van minstens $\u{A0}-21.474.836,48 in',
                'Enter an amount of at least -$21,474,836.48',
            ],
            [
                usdCentsSchema,
                1.5,
                'Vul een dollarbedrag met maximaal 2 decimalen in',
                'Enter a dollar amount with at most 2 decimals',
            ],
        ];
        for (const [schema, cents, dutch, english] of cases) {
            expect(messagesOf(Locale.Dutch, schema, cents)).toEqual([dutch]);
            expect(messagesOf(Locale.English, schema, cents)).toEqual([
                english,
            ]);
        }
    });

    it.each(LOCALES)(
        'explain every refused record number in %s without Zod text',
        (locale) => {
            const cases: readonly [z.ZodType, unknown][] = [
                [
                    bankrollTransferCreateSchema,
                    {
                        amountCents: 0,
                        kind: BankrollTransferKind.Deposit,
                        occurredOn: DAY,
                    },
                ],
                [
                    payoutCreateSchema,
                    {
                        accountId: ACCOUNT_ID,
                        grossCents: 0,
                        netCents: -1,
                        requestedOn: DAY,
                        status: PayoutStatus.Requested,
                    },
                ],
                [
                    snapshotCreateSchema,
                    {
                        accountId: ACCOUNT_ID,
                        asOf: DAY,
                        balanceCents: 1.5,
                        cumulativePayoutCents: -1,
                        payoutsTaken: 1e9,
                        source: SnapshotSource.Manual,
                        tradingDays: 1e9,
                    },
                ],
                [
                    personalRulesSchema,
                    { dailyLossLimitCents: 0, maxTradesPerDay: 0 },
                ],
                [personalRulesSchema, { maxTradesPerDay: 1000 }],
            ];
            for (const [schema, input] of cases) {
                const messages = messagesOf(locale, schema, input);
                expect(messages).not.toEqual([]);
                for (const message of messages) {
                    expect(message).not.toMatch(ZOD_TEXT);
                }
            }
        },
    );

    it('explain a rejected CSV row in Dutch', () => {
        const preview = previewSnapshotCsv(
            [
                'account,asOf,balance,cumulativePayout,tradingDays',
                `Alpha,${DAY},50000,-5,99999999`,
            ].join('\n'),
            [
                {
                    accountSize: 50_000,
                    archivedAt: null,
                    dashboardConvention: DashboardBalanceConvention.Nominal,
                    externalFirmId: null,
                    firmId: null,
                    fundedOn: null,
                    id: ACCOUNT_ID,
                    label: 'Alpha',
                    liveStartBalanceCents: null,
                    optIns: NO_PLAN_OPT_INS,
                    planLabel: 'Own firm',
                    planSerial: null,
                    purchasedOn: '2026-01-01',
                    readIssues: [],
                    stage: AccountStage.Eval,
                    tracking: AccountTracking.LedgerOnly,
                },
            ],
            [],
        );
        const texts =
            'rows' in preview
                ? preview.rows.flatMap((row) =>
                      row.issues.map((issue) =>
                          errorTextIn(Locale.Dutch)(issue.message),
                      ),
                  )
                : [];
        expect(texts).toContain('Vul een bedrag van minstens $\u{A0}0 in');
        for (const text of texts) expect(text).not.toMatch(ZOD_TEXT);
    });

    it.each(LOCALES)(
        'explain a rejected account CSV row in %s without Zod text',
        (locale) => {
            for (const size of ['0', '9999999999']) {
                const preview = previewAccountCsv(
                    [
                        'label,firm,plan,accountSize,stage,purchasedOn,tracking,maxRiskPerTrade',
                        `A,apex,x,${size},eval,${DAY},modeled,0`,
                        `B,apex,x,${size},eval,${DAY},ledger-only,0`,
                    ].join('\n'),
                    [],
                );
                const texts = csvIssues(preview).map((issue) =>
                    errorTextIn(locale)(issue.message),
                );
                expect(texts).not.toEqual([]);
                for (const text of texts) expect(text).not.toMatch(ZOD_TEXT);
            }
        },
    );
});
