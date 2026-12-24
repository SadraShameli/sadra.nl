import {
    and,
    asc,
    count,
    desc,
    eq,
    ne,
    notInArray,
    sql,
    type SQLWrapper,
} from 'drizzle-orm';
import 'server-only';

import type { Booking } from '~/lib/accounting/core/types';
import type {
    RunFailure,
    RunOutcome,
    RunSortKey,
    RunStatus,
    RunSummary,
    SortDirection,
} from '~/lib/accounting/runs/types';

import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { CredentialId, RunId, UserId } from '~/lib/accounting/core/ids';
import {
    LOCKED_RUN_STATUSES,
    POSTED_OUTCOME,
} from '~/lib/accounting/runs/edit-policy';
import { errorText } from '~/lib/i18n/ErrorText';
import { accountingCredential, accountingRun, db } from '~/server/db';

const RUN_SORT_EXPRESSIONS: Record<RunSortKey, SQLWrapper> = {
    accountingCredentialId: sql`(select ${accountingCredential.label} from ${accountingCredential} where ${accountingCredential.id} = ${accountingRun.accountingCredentialId})`,
    bookingsCount: sql`(${accountingRun.summary} ->> 'bookingsCount')::numeric`,
    createdAt: accountingRun.createdAt,
    startDate: accountingRun.startDate,
    status: accountingRun.status,
    totalEur: sql`(${accountingRun.summary} ->> 'totalEur')::numeric`,
    unknownsCount: sql`(${accountingRun.summary} ->> 'unknownsCount')::numeric`,
};

export interface AccountingRun {
    accountingCredentialId: CredentialId | null;
    apiCredentialIds: CredentialId[];
    bookings: Booking[];
    createdAt: Date;
    errorMessage: null | string;
    id: RunId;
    outcomes: Record<string, RunOutcome>;
    startDate: string;
    status: RunStatus;
    summary: RunSummary;
    updatedAt: Date;
    userId: UserId;
}

export interface CreateRunInput {
    accountingCredentialId: string | undefined;
    apiCredentialIds: readonly string[];
    bookings: Booking[];
    startDate: string;
    summary: RunSummary;
    userId: string;
}

export interface RunListFilter {
    accountingCredentialId?: CredentialId;
    status?: RunStatus;
}

export interface RunListOptions extends RunListFilter {
    limit?: number;
    offset?: number;
    sortBy?: RunSortKey;
    sortDir?: SortDirection;
}

export class AccountingRunRepo {
    async create(input: CreateRunInput): Promise<RunId> {
        const [row] = await db
            .insert(accountingRun)
            .values({
                accountingCredentialId: input.accountingCredentialId ?? null,
                apiCredentialIds: [...input.apiCredentialIds],
                bookings: input.bookings,
                startDate: input.startDate,
                status: 'planned',
                summary: input.summary,
                userId: input.userId,
            })
            .returning({ id: accountingRun.id });
        if (!row) {
            throw new ExplainedError(errorText('accounting.runNotCreated'));
        }
        return RunId(row.id);
    }

    async claimForPosting(
        id: RunId,
        userId: UserId,
    ): Promise<AccountingRun | null> {
        const [row] = await db
            .update(accountingRun)
            .set({
                errorMessage: null,
                status: 'posting',
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(accountingRun.id, id),
                    eq(accountingRun.userId, userId),
                    ne(accountingRun.status, 'posting'),
                ),
            )
            .returning();
        return row ? toAccountingRun(row) : null;
    }

    async get(id: RunId, userId: UserId): Promise<AccountingRun | null> {
        const [row] = await db
            .select()
            .from(accountingRun)
            .where(
                and(eq(accountingRun.id, id), eq(accountingRun.userId, userId)),
            )
            .limit(1);
        return row ? toAccountingRun(row) : null;
    }

    async count(userId: UserId, filter: RunListFilter = {}): Promise<number> {
        const [row] = await db
            .select({ total: count() })
            .from(accountingRun)
            .where(runListCondition(userId, filter));
        return row?.total ?? 0;
    }

    async list(
        userId: UserId,
        options: RunListOptions = {},
    ): Promise<AccountingRun[]> {
        const orderBy = options.sortDir === 'asc' ? asc : desc;
        const rows = await db
            .select()
            .from(accountingRun)
            .where(runListCondition(userId, options))
            .orderBy(
                orderBy(RUN_SORT_EXPRESSIONS[options.sortBy ?? 'createdAt']),
            )
            .limit(options.limit ?? 20)
            .offset(options.offset ?? 0);
        return rows.map(toAccountingRun);
    }

    async recordOutcome(
        id: RunId,
        userId: UserId,
        txnId: string,
        outcome: RunOutcome,
    ): Promise<void> {
        const patch = JSON.stringify({ [txnId]: outcome });
        await db
            .update(accountingRun)
            .set({
                outcomes: sql`${accountingRun.outcomes} || ${patch}::jsonb`,
                updatedAt: new Date(),
            })
            .where(
                and(eq(accountingRun.id, id), eq(accountingRun.userId, userId)),
            );
    }

    async setStatus(
        id: RunId,
        userId: UserId,
        status: RunStatus,
        failure: null | RunFailure = null,
    ): Promise<void> {
        await db
            .update(accountingRun)
            .set({
                errorMessage: failure?.error ?? null,
                status,
                summary: sql`(${accountingRun.summary} - 'errorText') || ${JSON.stringify({ errorText: failure?.errorText })}::jsonb`,
                updatedAt: new Date(),
            })
            .where(
                and(eq(accountingRun.id, id), eq(accountingRun.userId, userId)),
            );
    }

    async updateBooking(
        id: RunId,
        userId: UserId,
        txnId: string,
        patch: Partial<
            Pick<
                Booking,
                | 'counterpartLedger'
                | 'counterpartName'
                | 'direction'
                | 'isRefund'
                | 'taxCode'
            >
        >,
    ): Promise<void> {
        const edited = await db
            .update(accountingRun)
            .set({
                bookings: sql`(
                    select coalesce(
                        jsonb_agg(
                            case
                                when entry.element ->> 'txnId' = ${txnId}
                                then entry.element || ${JSON.stringify(patch)}::jsonb
                                else entry.element
                            end
                            order by entry.position
                        ),
                        '[]'::jsonb
                    )
                    from jsonb_array_elements(${accountingRun.bookings})
                        with ordinality as entry(element, position)
                )`,
                updatedAt: new Date(),
            })
            .where(
                and(
                    eq(accountingRun.id, id),
                    eq(accountingRun.userId, userId),
                    notInArray(accountingRun.status, [...LOCKED_RUN_STATUSES]),
                    sql`coalesce(${accountingRun.outcomes} -> ${txnId} ->> 'status', '') <> ${POSTED_OUTCOME}`,
                ),
            )
            .returning({ id: accountingRun.id });
        if (edited.length > 0) return;
        const run = await this.get(id, userId);
        if (!run) {
            throw new ExplainedError(errorText('accounting.runNotFound'));
        }
        throw new ExplainedError(
            errorText('accounting.bookingLocked', {
                status: run.status,
                txnId,
            }),
        );
    }
}

function runListCondition(userId: UserId, filter: RunListFilter) {
    return and(
        eq(accountingRun.userId, userId),
        filter.accountingCredentialId === undefined
            ? undefined
            : eq(
                  accountingRun.accountingCredentialId,
                  filter.accountingCredentialId,
              ),
        filter.status === undefined
            ? undefined
            : eq(accountingRun.status, filter.status),
    );
}

export const accountingRunRepo = new AccountingRunRepo();

function toAccountingRun(
    row: typeof accountingRun.$inferSelect,
): AccountingRun {
    return {
        accountingCredentialId: row.accountingCredentialId
            ? CredentialId(row.accountingCredentialId)
            : null,
        apiCredentialIds: row.apiCredentialIds.map((id) => CredentialId(id)),
        bookings: row.bookings,
        createdAt: row.createdAt,
        errorMessage: row.errorMessage,
        id: RunId(row.id),
        outcomes: row.outcomes,
        startDate: row.startDate,
        status: row.status,
        summary: row.summary,
        updatedAt: row.updatedAt,
        userId: UserId(row.userId),
    };
}
