import { TRPCError } from '@trpc/server';
import { and, asc, eq, inArray, ne } from 'drizzle-orm';
import 'server-only';
import { z } from 'zod';

import { isAbortError } from '~/lib/abort';
import { totalsOfCents } from '~/lib/accounting/core/bookingTotals';
import {
    ExplainedError,
    explanationOf,
} from '~/lib/accounting/core/ExplainedError';
import {
    CredentialId,
    LedgerId,
    RunId,
    UserId,
} from '~/lib/accounting/core/ids';
import { isExpectedAnswer } from '~/lib/accounting/core/provider-error';
import {
    type MatchType,
    rulePatternProblem,
} from '~/lib/accounting/core/rules/matcher';
import { Rule } from '~/lib/accounting/core/rules/rule';
import { RuleSet } from '~/lib/accounting/core/rules/rule-set';
import { tellFailure } from '~/lib/accounting/core/tellFailure';
import type { MessageKey } from '~/lib/i18n/Translator';
import '~/lib/accounting/credentials/server';
import {
    BOOKING_DIRECTIONS,
    type RawTransaction,
} from '~/lib/accounting/core/types';
import '~/lib/accounting/providers/index';
import {
    CredentialRegistry,
    CredentialRole,
    MetaFieldType,
} from '~/lib/accounting/credentials/index';
import { CREDENTIAL_META_SCHEMAS } from '~/lib/accounting/credentials/metaSchemas';
import {
    getCredentialTest,
    getFieldOptionsLoader,
} from '~/lib/accounting/credentials/server';
import { closeSession } from '~/lib/accounting/providers/closeSession';
import {
    ProviderRegistry,
    type ProviderSession,
} from '~/lib/accounting/providers/provider';
import { loadRuleSet } from '~/lib/accounting/rules/load';
import { RULE_ORDER } from '~/lib/accounting/rules/order';
import { bookingLocks } from '~/lib/accounting/runs/edit-policy';
import { failureOf } from '~/lib/accounting/runs/failureOf';
import { isUnconfirmedRun } from '~/lib/accounting/runs/outcomes';
import { postedEarlier } from '~/lib/accounting/runs/postedEarlier';
import {
    INTERRUPTED_RUN,
    isInterruptedRun,
} from '~/lib/accounting/runs/PostingLease';
import '~/lib/accounting/sources/index';
import { accountingRunRepo } from '~/lib/accounting/runs/repo';
import {
    RUN_LIST_STATUSES,
    RUN_SORT_KEYS,
    SORT_DIRECTIONS,
} from '~/lib/accounting/runs/types';
import { unreadImports } from '~/lib/accounting/runs/unreadImport';
import {
    type ApiSource,
    type ApiSourceContext,
    SourceRegistry,
} from '~/lib/accounting/sources/source';
import {
    accountingDateRangeSchema,
    AccountingGrouping,
    accountingGroupingOptions,
    accountingPeriodRanges,
    ledgerMovementReportSchema,
    mutationHistorySchema,
    readLedgerMovementReport,
    summarizeMutationHistory,
} from '~/lib/accounting/visualization';
import { allInOrder } from '~/lib/allInOrder';
import { openSecret, sealSecret } from '~/lib/crypto/secrets';
import { errorText } from '~/lib/i18n/ErrorText';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import {
    bankAccountUpsertSchema,
    credentialCreateSchema,
    credentialIdSchema,
    credentialMetaProblems,
    credentialUpdateSchema,
    ledgerReferenceSchema,
    ruleBacktestSchema,
    ruleCreateSchema,
    ruleReorderSchema,
    ruleUpdateSchema,
} from '~/lib/schemas/accounting';
import { createTRPCRouter, rootProcedure } from '~/server/api/trpc';
import {
    accountingBankAccount,
    accountingCredential,
    accountingRule,
    accountingRun,
    db,
} from '~/server/db';
import { positionById } from '~/server/db/integerById';

enum VisualizationRead {
    History = 'mutation history',
    LedgerMovements = 'ledger movements',
}

const UNAVAILABLE_READ = {
    [VisualizationRead.History]: 'accounting.historyUnavailable',
    [VisualizationRead.LedgerMovements]:
        'accounting.ledgerMovementsUnavailable',
} as const satisfies Record<VisualizationRead, MessageKey<'errors'>>;

interface LoadedCredential {
    kind: string;
    label: string;
    meta: Record<string, unknown>;
    secret: null | string;
}

async function explained<T>(read: () => Promise<T>): Promise<T> {
    try {
        return await read();
    } catch (error) {
        if (!(error instanceof ExplainedError)) throw error;
        const isExpected = isExpectedAnswer(error);
        if (isExpected) tellFailure(error, 'read');
        throw new TRPCError({
            cause: error,
            code: isExpected ? 'BAD_GATEWAY' : 'INTERNAL_SERVER_ERROR',
            message: error.detail,
        });
    }
}

function fetchTransactions(
    source: ApiSource,
    context: ApiSourceContext,
): Promise<RawTransaction[]> {
    return explained(() => source.fetch(context));
}

async function loadCredentialOrThrow(
    id: string,
    userId: string,
): Promise<LoadedCredential> {
    const [row] = await db
        .select({
            ciphertext: accountingCredential.ciphertext,
            kind: accountingCredential.kind,
            label: accountingCredential.label,
            meta: accountingCredential.meta,
        })
        .from(accountingCredential)
        .where(
            and(
                eq(accountingCredential.id, id),
                eq(accountingCredential.userId, userId),
            ),
        )
        .limit(1);
    if (!row) {
        throw new TRPCError({
            code: 'NOT_FOUND',
            message: errorText('accounting.credentialNotFound'),
        });
    }
    const secret =
        row.ciphertext === null ? null : await openStoredKey(row.ciphertext);
    return {
        kind: row.kind,
        label: row.label,
        meta: row.meta,
        secret,
    };
}

async function loadFieldOptions(input: {
    fieldKey: string;
    kind: string;
    meta: Record<string, unknown>;
    secret: string;
}): Promise<{
    options: { description?: string; label: string; value: string }[];
}> {
    const descriptor = CredentialRegistry.instance.get(input.kind);
    if (!descriptor) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.credentialKindUnknown', {
                kind: input.kind,
            }),
        });
    }
    const field = descriptor.metaFields.find((f) => f.key === input.fieldKey);
    if (field?.type !== MetaFieldType.Select) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.fieldNotSelect', {
                field: input.fieldKey,
                label: descriptor.label,
            }),
        });
    }
    const loader = getFieldOptionsLoader(input.kind, input.fieldKey);
    if (!loader) {
        throw new TRPCError({
            code: 'NOT_IMPLEMENTED',
            message: errorText('accounting.fieldLoaderMissing', {
                field: field.key,
                label: descriptor.label,
            }),
        });
    }
    try {
        const options = await loader({
            meta: input.meta,
            secret: input.secret,
        });
        return { options };
    } catch (error) {
        tellFailure(error, 'fieldOptions.load', {
            fieldKey: input.fieldKey,
            kind: input.kind,
        });
        throw new TRPCError({
            cause: error,
            code: 'BAD_REQUEST',
            message:
                error instanceof Error
                    ? explanationOf(error)
                    : errorText('accounting.optionsNotLoaded'),
        });
    }
}

async function openStoredKey(ciphertext: string): Promise<string> {
    try {
        return await openSecret(ciphertext);
    } catch (error) {
        tellFailure(error, 'openStoredKey');
        throw new TRPCError({
            cause: error,
            code: 'BAD_REQUEST',
            message: errorText('accounting.keyUnreadable'),
        });
    }
}

function readAccounting<T>(
    cred: LoadedCredential,
    run: (session: ProviderSession) => Promise<T>,
): Promise<T> {
    return explained(() => withAccountingSession(cred, run));
}

function requireAccountingSession(cred: LoadedCredential) {
    const descriptor = CredentialRegistry.instance.get(cred.kind);
    if (!descriptor) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.credentialKindUnknown', {
                kind: cred.kind,
            }),
        });
    }
    if (
        descriptor.role !== CredentialRole.Accounting ||
        !descriptor.accountingProviderId
    ) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.accountingUnreachable', {
                label: descriptor.label,
            }),
        });
    }
    const provider = ProviderRegistry.instance().get(
        descriptor.accountingProviderId,
    );
    if (!provider) {
        throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: errorText('accounting.providerNotRegistered', {
                provider: descriptor.accountingProviderId,
            }),
        });
    }
    return { descriptor, provider };
}

function requireSecret(cred: LoadedCredential): string {
    if (cred.secret === null) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.credentialWithoutSecret', {
                kind: cred.kind,
            }),
        });
    }
    return cred.secret;
}

function requireTransactionSource(cred: LoadedCredential): ApiSource {
    const descriptor = CredentialRegistry.instance.get(cred.kind);
    if (!descriptor) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.credentialKindUnknown', {
                kind: cred.kind,
            }),
        });
    }
    const source = descriptor.transactionSourceId
        ? SourceRegistry.instance.get(descriptor.transactionSourceId)
        : SourceRegistry.instance.findByCredentialKind(cred.kind);
    if (source?.kind !== 'api') {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('accounting.sourceMissing', {
                label: descriptor.label,
            }),
        });
    }
    return source;
}

async function withAccountingSession<T>(
    cred: LoadedCredential,
    run: (session: ProviderSession) => Promise<T>,
): Promise<T> {
    const { provider } = requireAccountingSession(cred);
    const session = await provider.openSession({
        meta: cred.meta,
        secret: requireSecret(cred),
    });
    try {
        return await run(session);
    } finally {
        await closeSession(session);
    }
}

async function withVisualizationSession<T>(
    id: string,
    userId: string,
    operation: VisualizationRead,
    run: (session: ProviderSession) => Promise<T>,
): Promise<T> {
    try {
        const credential = await loadCredentialOrThrow(id, userId);
        return await withAccountingSession(credential, run);
    } catch (error) {
        if (error instanceof TRPCError) throw error;
        if (isAbortError(error)) {
            throw new TRPCError({ code: 'CLIENT_CLOSED_REQUEST' });
        }
        tellFailure(error, 'visualization', { operation });
        throw new TRPCError({
            code: 'BAD_GATEWAY',
            message: errorText(UNAVAILABLE_READ[operation]),
        });
    }
}

const idInputSchema = z.object({ id: z.uuid() });
const credentialIdInputSchema = z.object({ credentialId: z.uuid() });

const fieldOptionsLoadInputSchema = z.object({
    fieldKey: z.string().min(1).max(64),
    kind: z.string().min(1).max(32),
    meta: z.record(z.string(), z.unknown()).default({}),
    secret: z.string().min(1),
});

const fieldOptionsLoadForCredentialInputSchema = z.object({
    credentialId: z.uuid(),
    fieldKey: z.string().min(1).max(64),
    metaOverride: z.record(z.string(), z.unknown()).optional(),
});

const ledgersListInputSchema = z.object({
    category: z.string().min(1).max(16).optional(),
    credentialId: z.uuid(),
});

const mutationsRangeInputSchema = z.object({
    credentialId: z.uuid(),
    dateFrom: z.iso.date().optional(),
    dateTo: z.iso.date().optional(),
});

const mutationsListInputSchema = mutationsRangeInputSchema.extend({
    limit: z.number().int().min(1).max(2000).default(20),
    offset: z.number().int().min(0).default(0),
});

const ledgerMovementReportInputSchema = credentialIdInputSchema
    .extend({
        grouping: z.enum(AccountingGrouping).optional(),
        range: accountingDateRangeSchema,
    })
    .refine(
        ({ grouping, range }) =>
            grouping === undefined ||
            accountingGroupingOptions(range).includes(grouping),
        { error: errorText('accounting.groupingTooFine') },
    );

const runsListInputSchema = z.object({
    accountingCredentialId: z.uuid().optional(),
    counterpart: z.string().trim().min(1).max(128).optional(),
    limit: z.number().int().min(1).max(100).default(20),
    offset: z.number().int().min(0).default(0),
    sortBy: z.enum(RUN_SORT_KEYS).optional(),
    sortDir: z.enum(SORT_DIRECTIONS).optional(),
    status: z.enum(RUN_LIST_STATUSES).optional(),
});

const runsUpdateBookingInputSchema = z.object({
    patch: z
        .object({
            counterpartLedger: ledgerReferenceSchema.optional(),
            counterpartName: z.string().min(1).optional(),
            direction: z.enum(BOOKING_DIRECTIONS).optional(),
            isRefund: z.boolean().optional(),
            taxCode: z.string().min(1).max(32).optional(),
        })
        .refine(({ direction, isRefund }) => direction !== 'OUT' || !isRefund, {
            error: errorText('accounting.refundOut'),
            path: ['isRefund'],
        }),
    runId: z.uuid(),
    txnId: z.string().min(1),
});

const transactionsListInputSchema = z.object({
    accountingCredentialId: z.uuid().optional(),
    credentialId: z.uuid(),
    from: z.iso.date(),
    to: z.iso.date(),
});

function assertUsablePattern(matchType: MatchType, pattern: string): void {
    const problem = rulePatternProblem(matchType, pattern);
    if (problem !== null) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: problem });
    }
}

export const accountingRouter = createTRPCRouter({
    bankAccounts: createTRPCRouter({
        delete: rootProcedure
            .input(idInputSchema)
            .mutation(async ({ ctx, input }) => {
                await ctx.db
                    .delete(accountingBankAccount)
                    .where(
                        and(
                            eq(accountingBankAccount.id, input.id),
                            eq(accountingBankAccount.userId, ctx.userId),
                        ),
                    );
                return { ok: true };
            }),
        list: rootProcedure
            .input(credentialIdInputSchema)
            .query(({ ctx, input }) =>
                ctx.db
                    .select({
                        currency: accountingBankAccount.currency,
                        id: accountingBankAccount.id,
                        ledger: {
                            id: accountingBankAccount.ledgerId,
                            label: accountingBankAccount.ledgerLabel,
                        },
                    })
                    .from(accountingBankAccount)
                    .where(
                        and(
                            eq(
                                accountingBankAccount.credentialId,
                                input.credentialId,
                            ),
                            eq(accountingBankAccount.userId, ctx.userId),
                        ),
                    )
                    .orderBy(asc(accountingBankAccount.currency)),
            ),
        upsert: rootProcedure
            .input(bankAccountUpsertSchema)
            .mutation(async ({ ctx, input }) => {
                await loadCredentialOrThrow(input.credentialId, ctx.userId);
                await ctx.db.transaction(async (transaction) => {
                    await transaction
                        .insert(accountingBankAccount)
                        .values({
                            credentialId: input.credentialId,
                            currency: input.currency,
                            ledgerId: input.ledger.id,
                            ledgerLabel: input.ledger.label,
                            userId: ctx.userId,
                        })
                        .onConflictDoUpdate({
                            set: {
                                ledgerId: input.ledger.id,
                                ledgerLabel: input.ledger.label,
                                updatedAt: new Date(),
                            },
                            target: [
                                accountingBankAccount.userId,
                                accountingBankAccount.credentialId,
                                accountingBankAccount.currency,
                            ],
                        });
                    if (input.replacesId === undefined) return;
                    await transaction
                        .delete(accountingBankAccount)
                        .where(
                            and(
                                eq(accountingBankAccount.id, input.replacesId),
                                eq(accountingBankAccount.userId, ctx.userId),
                                eq(
                                    accountingBankAccount.credentialId,
                                    input.credentialId,
                                ),
                                ne(
                                    accountingBankAccount.currency,
                                    input.currency,
                                ),
                            ),
                        );
                });
                return { ok: true };
            }),
    }),

    credentials: createTRPCRouter({
        create: rootProcedure
            .input(credentialCreateSchema)
            .mutation(async ({ ctx, input }) => {
                const descriptor = CredentialRegistry.instance.get(input.kind);
                if (!descriptor) {
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: errorText('accounting.credentialKindUnknown', {
                            kind: input.kind,
                        }),
                    });
                }
                const meta = CREDENTIAL_META_SCHEMAS[descriptor.id].parse(
                    input.meta,
                );
                const ciphertext = input.secret
                    ? await sealSecret(input.secret)
                    : null;
                const [row] = await ctx.db
                    .insert(accountingCredential)
                    .values({
                        ciphertext,
                        kind: input.kind,
                        label: input.label,
                        meta,
                        userId: ctx.userId,
                    })
                    .returning({ id: accountingCredential.id });
                if (!row) {
                    throw new TRPCError({
                        code: 'INTERNAL_SERVER_ERROR',
                        message: errorText('accounting.credentialNotSaved'),
                    });
                }
                return { id: row.id };
            }),
        delete: rootProcedure
            .input(credentialIdSchema)
            .mutation(async ({ ctx, input }) => {
                await ctx.db
                    .delete(accountingCredential)
                    .where(
                        and(
                            eq(accountingCredential.id, input.id),
                            eq(accountingCredential.userId, ctx.userId),
                        ),
                    );
                return { ok: true };
            }),
        list: rootProcedure.query(async ({ ctx }) => {
            const rows = await ctx.db
                .select({
                    createdAt: accountingCredential.createdAt,
                    id: accountingCredential.id,
                    isActive: accountingCredential.isActive,
                    kind: accountingCredential.kind,
                    label: accountingCredential.label,
                    lastUsedAt: accountingCredential.lastUsedAt,
                    meta: accountingCredential.meta,
                    updatedAt: accountingCredential.updatedAt,
                })
                .from(accountingCredential)
                .where(eq(accountingCredential.userId, ctx.userId))
                .orderBy(
                    asc(accountingCredential.kind),
                    asc(accountingCredential.label),
                );
            return rows;
        }),
        setActive: rootProcedure
            .input(credentialIdSchema)
            .mutation(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(input.id, ctx.userId);
                const role = CredentialRegistry.instance.get(cred.kind)?.role;
                if (!role) {
                    throw new TRPCError({
                        code: 'BAD_REQUEST',
                        message: errorText('accounting.credentialKindUnknown', {
                            kind: cred.kind,
                        }),
                    });
                }
                const roleKinds = CredentialRegistry.instance
                    .listByRole(role)
                    .map((d) => d.id);
                await ctx.db
                    .update(accountingCredential)
                    .set({ isActive: eq(accountingCredential.id, input.id) })
                    .where(
                        and(
                            eq(accountingCredential.userId, ctx.userId),
                            inArray(accountingCredential.kind, roleKinds),
                        ),
                    );
                return { ok: true };
            }),
        test: rootProcedure
            .input(credentialIdSchema)
            .mutation(async ({ ctx, input }) => {
                const translate = errorTextIn(localeFromHeaders(ctx.headers));
                const cred = await loadCredentialOrThrow(input.id, ctx.userId);
                const descriptor = CredentialRegistry.instance.get(cred.kind);
                if (!descriptor) {
                    return {
                        detail: translate(
                            errorText('accounting.credentialKindUnknown', {
                                kind: cred.kind,
                            }),
                        ),
                        latencyMs: 0,
                        ok: false as const,
                    };
                }
                const testFunction = getCredentialTest(cred.kind);
                if (!testFunction) {
                    return {
                        detail: translate(
                            errorText('accounting.credentialUntestable', {
                                label: descriptor.label,
                            }),
                        ),
                        latencyMs: 0,
                        ok: false as const,
                    };
                }
                if (cred.secret === null) {
                    return {
                        detail: translate(
                            errorText('accounting.credentialSecretMissing', {
                                label: descriptor.label,
                            }),
                        ),
                        latencyMs: 0,
                        ok: false as const,
                    };
                }
                const started = Date.now();
                try {
                    const result = await testFunction({
                        meta: cred.meta,
                        secret: cred.secret,
                    });
                    if (result.ok) {
                        await ctx.db
                            .update(accountingCredential)
                            .set({ lastUsedAt: new Date() })
                            .where(
                                and(
                                    eq(accountingCredential.id, input.id),
                                    eq(accountingCredential.userId, ctx.userId),
                                ),
                            );
                    }
                    return {
                        detail: translate(result.detail),
                        latencyMs: Date.now() - started,
                        ok: result.ok,
                    };
                } catch (error) {
                    tellFailure(error, 'credential.test', {
                        credentialId: input.id,
                        kind: cred.kind,
                    });
                    return {
                        detail: translate(explanationOf(error)),
                        latencyMs: Date.now() - started,
                        ok: false as const,
                    };
                }
            }),
        update: rootProcedure
            .input(credentialUpdateSchema)
            .mutation(async ({ ctx, input }) => {
                const patch: Record<string, unknown> = {
                    updatedAt: new Date(),
                    ...(input.label !== undefined && { label: input.label }),
                };
                if (input.meta !== undefined) {
                    const [row] = await ctx.db
                        .select({
                            kind: accountingCredential.kind,
                        })
                        .from(accountingCredential)
                        .where(
                            and(
                                eq(accountingCredential.id, input.id),
                                eq(accountingCredential.userId, ctx.userId),
                            ),
                        )
                        .limit(1);
                    if (!row) {
                        throw new TRPCError({
                            code: 'NOT_FOUND',
                            message: errorText('accounting.credentialNotFound'),
                        });
                    }
                    const descriptor = CredentialRegistry.instance.get(
                        row.kind,
                    );
                    const [problem] = credentialMetaProblems(
                        row.kind,
                        input.meta,
                    );
                    if (problem !== undefined) {
                        throw new TRPCError({
                            code: 'BAD_REQUEST',
                            message: problem.message,
                        });
                    }
                    patch.meta = descriptor
                        ? CREDENTIAL_META_SCHEMAS[descriptor.id].parse(
                              input.meta,
                          )
                        : input.meta;
                }
                if (input.secret !== undefined) {
                    patch.ciphertext = await sealSecret(input.secret);
                }
                await ctx.db
                    .update(accountingCredential)
                    .set(patch)
                    .where(
                        and(
                            eq(accountingCredential.id, input.id),
                            eq(accountingCredential.userId, ctx.userId),
                        ),
                    );
                return { ok: true };
            }),
    }),

    fieldOptions: createTRPCRouter({
        load: rootProcedure
            .input(fieldOptionsLoadInputSchema)
            .mutation(async ({ input }) => {
                return loadFieldOptions({
                    fieldKey: input.fieldKey,
                    kind: input.kind,
                    meta: input.meta,
                    secret: input.secret,
                });
            }),
        loadForCredential: rootProcedure
            .input(fieldOptionsLoadForCredentialInputSchema)
            .mutation(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                return loadFieldOptions({
                    fieldKey: input.fieldKey,
                    kind: cred.kind,
                    meta: { ...cred.meta, ...input.metaOverride },
                    secret: requireSecret(cred),
                });
            }),
    }),

    ledgers: createTRPCRouter({
        list: rootProcedure
            .input(ledgersListInputSchema)
            .query(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                return readAccounting(cred, (session) =>
                    session.listLedgers({ category: input.category }),
                );
            }),
    }),

    mutations: createTRPCRouter({
        count: rootProcedure
            .input(mutationsRangeInputSchema)
            .query(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                return readAccounting(cred, (session) =>
                    session.countMutations({
                        dateFrom: input.dateFrom,
                        dateTo: input.dateTo,
                    }),
                );
            }),

        latestDate: rootProcedure
            .input(credentialIdInputSchema)
            .query(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                return readAccounting(cred, (session) =>
                    session.latestMutationDate(),
                );
            }),

        list: rootProcedure
            .input(mutationsListInputSchema)
            .query(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                return readAccounting(cred, (session) =>
                    session.listMutations({
                        dateFrom: input.dateFrom,
                        dateTo: input.dateTo,
                        limit: input.limit,
                        offset: input.offset,
                    }),
                );
            }),
    }),

    rules: createTRPCRouter({
        backtest: rootProcedure
            .input(ruleBacktestSchema)
            .query(async ({ ctx, input }) => {
                assertUsablePattern(input.matchType ?? 'contains', input.match);
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                const source = requireTransactionSource(cred);
                const txns = await fetchTransactions(source, {
                    from: input.from,
                    meta: cred.meta,
                    secret: requireSecret(cred),
                    to: input.to,
                });
                const candidate = new RuleSet([
                    Rule.fromRow({
                        currency: input.currency,
                        dateFrom: input.dateFrom,
                        dateTo: input.dateTo,
                        direction: input.direction,
                        display: 'backtest',
                        id: 'backtest',
                        ledger: { id: LedgerId(''), label: '' },
                        match: input.match,
                        matchType: input.matchType,
                        maxAmount: input.maxAmount,
                        minAmount: input.minAmount,
                        taxCode: 'backtest',
                    }),
                ]);
                const matched = txns.filter(
                    (tx) => candidate.findMatch(tx) !== null,
                );
                const totalByCurrency: Record<string, number> = {};
                for (const tx of matched) {
                    totalByCurrency[tx.sourceCurrency] =
                        (totalByCurrency[tx.sourceCurrency] ?? 0) +
                        Math.abs(tx.sourceAmount);
                }
                return {
                    matchCount: matched.length,
                    sample: matched.slice(0, 5),
                    totalByCurrency,
                    transactionCount: txns.length,
                };
            }),
        create: rootProcedure
            .input(ruleCreateSchema)
            .mutation(async ({ ctx, input }) => {
                await loadCredentialOrThrow(input.credentialId, ctx.userId);
                const existing = await ctx.db
                    .select({ sortOrder: accountingRule.sortOrder })
                    .from(accountingRule)
                    .where(
                        and(
                            eq(accountingRule.credentialId, input.credentialId),
                            eq(accountingRule.userId, ctx.userId),
                        ),
                    );
                const lastPlace = Math.max(
                    -1,
                    ...existing.map(({ sortOrder }) => sortOrder),
                );
                const [row] = await ctx.db
                    .insert(accountingRule)
                    .values({
                        credentialId: input.credentialId,
                        currency: input.currency,
                        dateFrom: input.dateFrom,
                        dateTo: input.dateTo,
                        direction: input.direction,
                        display: input.display,
                        ledgerId: input.ledger.id,
                        ledgerLabel: input.ledger.label,
                        match: input.match,
                        matchType: input.matchType ?? 'contains',
                        maxAmount: input.maxAmount,
                        minAmount: input.minAmount,
                        sortOrder: lastPlace + 1,
                        userId: ctx.userId,
                        vatCode: input.taxCode,
                    })
                    .returning({ id: accountingRule.id });
                if (!row) {
                    throw new TRPCError({
                        code: 'INTERNAL_SERVER_ERROR',
                        message: errorText('accounting.ruleNotCreated'),
                    });
                }
                return { id: row.id };
            }),
        delete: rootProcedure
            .input(idInputSchema)
            .mutation(async ({ ctx, input }) => {
                await ctx.db
                    .delete(accountingRule)
                    .where(
                        and(
                            eq(accountingRule.id, input.id),
                            eq(accountingRule.userId, ctx.userId),
                        ),
                    );
                return { ok: true };
            }),
        list: rootProcedure
            .input(credentialIdInputSchema)
            .query(async ({ ctx, input }) => {
                const rows = await ctx.db
                    .select({
                        currency: accountingRule.currency,
                        dateFrom: accountingRule.dateFrom,
                        dateTo: accountingRule.dateTo,
                        direction: accountingRule.direction,
                        display: accountingRule.display,
                        id: accountingRule.id,
                        ledger: {
                            id: accountingRule.ledgerId,
                            label: accountingRule.ledgerLabel,
                        },
                        match: accountingRule.match,
                        matchType: accountingRule.matchType,
                        maxAmount: accountingRule.maxAmount,
                        minAmount: accountingRule.minAmount,
                        sortOrder: accountingRule.sortOrder,
                        taxCode: accountingRule.vatCode,
                    })
                    .from(accountingRule)
                    .where(
                        and(
                            eq(accountingRule.credentialId, input.credentialId),
                            eq(accountingRule.userId, ctx.userId),
                        ),
                    )
                    .orderBy(...RULE_ORDER);
                return rows.map((rule) => ({
                    ...rule,
                    patternProblem: rulePatternProblem(
                        rule.matchType,
                        rule.match,
                    ),
                }));
            }),
        reorder: rootProcedure
            .input(ruleReorderSchema)
            .mutation(async ({ ctx, input }) => {
                await ctx.db
                    .update(accountingRule)
                    .set({
                        sortOrder: positionById(
                            accountingRule.id,
                            input.orderedIds,
                        ),
                        updatedAt: new Date(),
                    })
                    .where(
                        and(
                            inArray(accountingRule.id, input.orderedIds),
                            eq(accountingRule.credentialId, input.credentialId),
                            eq(accountingRule.userId, ctx.userId),
                        ),
                    );
                return { ok: true };
            }),
        update: rootProcedure
            .input(ruleUpdateSchema)
            .mutation(async ({ ctx, input }) => {
                if (
                    input.match !== undefined ||
                    input.matchType !== undefined
                ) {
                    const [stored] = await ctx.db
                        .select({
                            match: accountingRule.match,
                            matchType: accountingRule.matchType,
                        })
                        .from(accountingRule)
                        .where(
                            and(
                                eq(accountingRule.id, input.id),
                                eq(accountingRule.userId, ctx.userId),
                            ),
                        )
                        .limit(1);
                    if (stored !== undefined) {
                        const match = input.match ?? stored.match;
                        const matchType = input.matchType ?? stored.matchType;
                        if (
                            match !== stored.match ||
                            matchType !== stored.matchType
                        ) {
                            assertUsablePattern(matchType, match);
                        }
                    }
                }
                const patch: Record<string, unknown> = {
                    updatedAt: new Date(),
                    ...(input.currency !== undefined && {
                        currency: input.currency,
                    }),
                    ...(input.dateFrom !== undefined && {
                        dateFrom: input.dateFrom,
                    }),
                    ...(input.dateTo !== undefined && { dateTo: input.dateTo }),
                    ...(input.direction !== undefined && {
                        direction: input.direction,
                    }),
                    ...(input.display !== undefined && {
                        display: input.display,
                    }),
                };
                if (input.ledger !== undefined) {
                    patch.ledgerId = input.ledger.id;
                    patch.ledgerLabel = input.ledger.label;
                }
                if (input.match !== undefined) patch.match = input.match;
                if (input.matchType !== undefined)
                    patch.matchType = input.matchType;
                if (input.maxAmount !== undefined)
                    patch.maxAmount = input.maxAmount;
                if (input.minAmount !== undefined)
                    patch.minAmount = input.minAmount;
                if (input.taxCode !== undefined) patch.vatCode = input.taxCode;
                await ctx.db
                    .update(accountingRule)
                    .set(patch)
                    .where(
                        and(
                            eq(accountingRule.id, input.id),
                            eq(accountingRule.userId, ctx.userId),
                        ),
                    );
                return { ok: true };
            }),
    }),

    runs: createTRPCRouter({
        dismissNotice: rootProcedure
            .input(idInputSchema)
            .output(z.boolean())
            .mutation(async ({ ctx, input }) => {
                const [updated] = await ctx.db
                    .update(accountingRun)
                    .set({ isNoticeDismissed: true })
                    .where(
                        and(
                            eq(accountingRun.userId, ctx.userId),
                            eq(accountingRun.id, input.id),
                        ),
                    )
                    .returning({ id: accountingRun.id });
                if (!updated) throw new TRPCError({ code: 'NOT_FOUND' });
                return true;
            }),
        get: rootProcedure
            .input(idInputSchema)
            .query(async ({ ctx, input }) => {
                const run = await accountingRunRepo.get(
                    RunId(input.id),
                    UserId(ctx.userId),
                );
                if (!run) {
                    throw new TRPCError({
                        code: 'NOT_FOUND',
                        message: errorText('accounting.runNotFound'),
                    });
                }
                const isInterrupted = isInterruptedRun(run);
                return {
                    ...run,
                    bookingLocks: bookingLocks(run),
                    errorMessage: isInterrupted
                        ? failureOf(INTERRUPTED_RUN).error
                        : run.errorMessage,
                    isInterrupted,
                    postedEarlier: postedEarlier(
                        await accountingRunRepo.postedBefore(run),
                    ),
                };
            }),
        list: rootProcedure
            .input(runsListInputSchema)
            .query(async ({ ctx, input }) => {
                const userId = UserId(ctx.userId);
                const filter = {
                    accountingCredentialId:
                        input.accountingCredentialId === undefined
                            ? undefined
                            : CredentialId(input.accountingCredentialId),
                    counterpart: input.counterpart,
                    status: input.status,
                };
                const [runs, totalCount] = await Promise.all([
                    accountingRunRepo.list(userId, {
                        ...filter,
                        limit: input.limit,
                        offset: input.offset,
                        sortBy: input.sortBy,
                        sortDir: input.sortDir,
                    }),
                    accountingRunRepo.count(userId, filter),
                ]);
                return {
                    items: runs.map((r) => ({
                        accountingCredentialId: r.accountingCredentialId,
                        bookingsCount: r.booked.count,
                        createdAt: r.createdAt,
                        id: r.id,
                        isInterrupted: isInterruptedRun(r),
                        isUnconfirmed: isUnconfirmedRun(r),
                        startDate: r.startDate,
                        status: r.status,
                        totals: totalsOfCents(r.booked),
                        unknownsCount: r.summary?.unknownsCount ?? null,
                    })),
                    totalCount,
                };
            }),
        unread: rootProcedure
            .input(credentialIdInputSchema)
            .query(async ({ ctx, input }) => {
                const [imports, connections] = await Promise.all([
                    accountingRunRepo.recentImports(
                        UserId(ctx.userId),
                        CredentialId(input.credentialId),
                    ),
                    ctx.db
                        .select({ id: accountingCredential.id })
                        .from(accountingCredential)
                        .where(eq(accountingCredential.userId, ctx.userId)),
                ]);
                return unreadImports(
                    imports,
                    new Set(connections.map(({ id }) => id)),
                );
            }),
        updateBooking: rootProcedure
            .input(runsUpdateBookingInputSchema)
            .mutation(async ({ ctx, input }) => {
                try {
                    await accountingRunRepo.updateBooking(
                        RunId(input.runId),
                        UserId(ctx.userId),
                        input.txnId,
                        input.patch,
                    );
                } catch (error) {
                    if (!(error instanceof z.ZodError)) {
                        tellFailure(error, 'booking.update', {
                            runId: input.runId,
                        });
                    }
                    throw new TRPCError({
                        cause: error,
                        code: 'BAD_REQUEST',
                        message:
                            error instanceof Error
                                ? explanationOf(error)
                                : errorText('accounting.bookingNotUpdated'),
                    });
                }
                return { ok: true };
            }),
    }),

    taxCodes: createTRPCRouter({
        list: rootProcedure
            .input(credentialIdInputSchema)
            .query(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                return readAccounting(cred, async (session) => {
                    const catalog = await session.taxCodes();
                    return catalog.list().map((opt) => ({
                        code: opt.code.toString(),
                        label: opt.label,
                    }));
                });
            }),
    }),

    transactions: createTRPCRouter({
        list: rootProcedure
            .input(transactionsListInputSchema)
            .query(async ({ ctx, input }) => {
                const cred = await loadCredentialOrThrow(
                    input.credentialId,
                    ctx.userId,
                );
                const source = requireTransactionSource(cred);
                const [txns, ruleSet] = await Promise.all([
                    fetchTransactions(source, {
                        from: input.from,
                        meta: cred.meta,
                        secret: requireSecret(cred),
                        to: input.to,
                    }),
                    loadRuleSet(input.accountingCredentialId, ctx.userId),
                ]);
                return txns.map((tx) => ({
                    ...tx,
                    match: ruleSet.classify(tx),
                }));
            }),
    }),

    visualizations: createTRPCRouter({
        history: rootProcedure
            .input(credentialIdInputSchema)
            .output(mutationHistorySchema)
            .query(({ ctx, input }) =>
                withVisualizationSession(
                    input.credentialId,
                    ctx.userId,
                    VisualizationRead.History,
                    async (session) => {
                        const [mutations, ledgers] = await allInOrder([
                            session.listAllMutations(),
                            session.listLedgers(),
                        ]);
                        return summarizeMutationHistory(
                            mutations,
                            ledgers,
                            session.listLedgerMovements !== undefined,
                        );
                    },
                ),
            ),
        ledgerMovements: rootProcedure
            .input(ledgerMovementReportInputSchema)
            .output(ledgerMovementReportSchema)
            .query(({ ctx, input, signal }) =>
                withVisualizationSession(
                    input.credentialId,
                    ctx.userId,
                    VisualizationRead.LedgerMovements,
                    (session) => {
                        const read = session.listLedgerMovements?.bind(session);
                        if (read === undefined) {
                            throw new TRPCError({
                                code: 'NOT_IMPLEMENTED',
                                message: errorText(
                                    'accounting.ledgerMovementsUnsupported',
                                ),
                            });
                        }
                        const periods =
                            input.grouping === undefined
                                ? [input.range]
                                : accountingPeriodRanges(
                                      input.range,
                                      input.grouping,
                                  );
                        return readLedgerMovementReport(periods, read, signal);
                    },
                ),
            ),
    }),
});
