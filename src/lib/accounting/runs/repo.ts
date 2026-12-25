import { subDays } from 'date-fns';
import {
    and,
    asc,
    count,
    desc,
    eq,
    gt,
    gte,
    inArray,
    lt,
    lte,
    notInArray,
    or,
    type SQL,
    sql,
    type SQLWrapper,
} from 'drizzle-orm';
import 'server-only';

import type { Booking } from '~/lib/accounting/core/types';
import type {
    RunFailure,
    RunListStatus,
    RunOutcome,
    RunSortKey,
    RunStatus,
    RunSummary,
    SortDirection,
} from '~/lib/accounting/runs/types';

import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { CredentialId, RunId, UserId } from '~/lib/accounting/core/ids';
import {
    bookingLock,
    LOCKED_RUN_STATUSES,
    POSTED_OUTCOME,
} from '~/lib/accounting/runs/edit-policy';
import {
    finishedStatus,
    interruptedOutcomes,
    mergedOutcomes,
    type RunOutcomes,
    uncertainElsewhere,
} from '~/lib/accounting/runs/outcomes';
import { type PostedImport } from '~/lib/accounting/runs/postedEarlier';
import {
    interruptedBefore,
    isInterruptedRun,
    oldestUnsettled,
} from '~/lib/accounting/runs/PostingLease';
import { readRunSummary } from '~/lib/accounting/runs/readRunSummary';
import { INTERRUPTED_STATUS } from '~/lib/accounting/runs/types';
import { type ImportRecord } from '~/lib/accounting/runs/unreadImport';
import { errorText } from '~/lib/i18n/ErrorText';
import { accountingCredential, accountingRun, db } from '~/server/db';

const RECENT_DAYS = 90;

const HOLDS_POSTED = ['partial', 'posted', 'posting'] as const;

const POSTING_LOCK_PREFIX = 'accounting-posting:';

const MONEY_IN = moneyOf(sql`entry.element ->> 'direction' = 'IN'`);

const MONEY_OUT = moneyOf(sql`entry.element ->> 'direction' <> 'IN'`);

const RUN_SORT_EXPRESSIONS: Record<RunSortKey, SQLWrapper> = {
    accountingCredentialId: sql`(select ${accountingCredential.label} from ${accountingCredential} where ${accountingCredential.id} = ${accountingRun.accountingCredentialId})`,
    bookingsCount: sql`jsonb_array_length(${accountingRun.bookings})`,
    createdAt: accountingRun.createdAt,
    inEur: MONEY_IN,
    outEur: MONEY_OUT,
    resultEur: sql`${MONEY_IN} - ${MONEY_OUT}`,
    startDate: accountingRun.startDate,
    status: accountingRun.status,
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
    summary: null | RunSummary;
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
    counterpart?: string;
    status?: RunListStatus;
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
        return db.transaction(async (transaction) => {
            await transaction.execute(
                sql`select pg_advisory_xact_lock(hashtextextended(${`${POSTING_LOCK_PREFIX}${userId}`}, 0))`,
            );
            const isRecent = or(
                eq(accountingRun.status, 'posting'),
                gte(accountingRun.updatedAt, oldestUnsettled()),
            );
            const recent = await transaction
                .select({
                    id: accountingRun.id,
                    outcomes: accountingRun.outcomes,
                    status: accountingRun.status,
                    updatedAt: accountingRun.updatedAt,
                })
                .from(accountingRun)
                .where(and(eq(accountingRun.userId, userId), isRecent));
            const isBusy = recent.some(
                (run) => run.status === 'posting' && !isInterruptedRun(run),
            );
            if (isBusy) return null;
            const ownRun = and(
                eq(accountingRun.id, id),
                eq(accountingRun.userId, userId),
            );
            const [stored] = await transaction
                .select()
                .from(accountingRun)
                .where(ownRun)
                .for('update');
            if (stored === undefined) return null;
            const own =
                stored.status === 'posting'
                    ? interruptedOutcomes(stored)
                    : stored.outcomes;
            const others = recent.filter((run) => run.id !== id);
            const [claimed] = await transaction
                .update(accountingRun)
                .set({
                    errorMessage: null,
                    outcomes: uncertainElsewhere(own, stored.bookings, others),
                    status: 'posting',
                    summary: summaryWith(null),
                    updatedAt: new Date(),
                })
                .where(ownRun)
                .returning();
            return claimed ? toAccountingRun(claimed) : null;
        });
    }

    async finishPosting(
        id: RunId,
        userId: UserId,
        outcomes: RunOutcomes,
        failure: null | RunFailure = null,
    ): Promise<void> {
        await db.transaction(async (transaction) => {
            const ownRun = and(
                eq(accountingRun.id, id),
                eq(accountingRun.userId, userId),
            );
            const [stored] = await transaction
                .select()
                .from(accountingRun)
                .where(ownRun)
                .for('update');
            if (stored === undefined) return;
            const merged = mergedOutcomes(stored.outcomes, outcomes);
            const errorMessage = failure?.error ?? null;
            await transaction
                .update(accountingRun)
                .set({
                    errorMessage,
                    outcomes: merged,
                    status: finishedStatus(
                        stored.bookings,
                        merged,
                        errorMessage,
                    ),
                    summary: summaryWith(failure),
                    updatedAt: new Date(),
                })
                .where(ownRun);
        });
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

    async postedBefore({
        accountingCredentialId,
        createdAt,
        userId,
    }: AccountingRun): Promise<PostedImport[]> {
        if (accountingCredentialId === null) return [];
        return db
            .select({
                bookings: accountingRun.bookings,
                createdAt: accountingRun.createdAt,
                outcomes: accountingRun.outcomes,
            })
            .from(accountingRun)
            .where(
                and(
                    runListCondition(userId, { accountingCredentialId }),
                    lt(accountingRun.createdAt, createdAt),
                    inArray(accountingRun.status, [...HOLDS_POSTED]),
                ),
            )
            .orderBy(asc(accountingRun.createdAt));
    }

    async recentImports(
        userId: UserId,
        accountingCredentialId: CredentialId,
    ): Promise<ImportRecord[]> {
        const since = subDays(new Date(), RECENT_DAYS);
        const rows = await db
            .select({
                apiCredentialIds: accountingRun.apiCredentialIds,
                startDate: accountingRun.startDate,
                status: accountingRun.status,
                summary: accountingRun.summary,
            })
            .from(accountingRun)
            .where(
                and(
                    runListCondition(userId, { accountingCredentialId }),
                    gte(accountingRun.createdAt, since),
                ),
            )
            .orderBy(desc(accountingRun.createdAt));
        return rows.map((row) => ({
            ...row,
            summary: readRunSummary(row.summary),
        }));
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
                and(
                    eq(accountingRun.id, id),
                    eq(accountingRun.userId, userId),
                    sql`coalesce(${accountingRun.outcomes} -> ${txnId} ->> 'status', '') <> ${POSTED_OUTCOME}`,
                ),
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
        const isEdited = await db.transaction(async (transaction) => {
            const [stored] = await transaction
                .select({ bookings: accountingRun.bookings })
                .from(accountingRun)
                .where(
                    and(
                        eq(accountingRun.id, id),
                        eq(accountingRun.userId, userId),
                    ),
                )
                .for('update');
            assertNoRefundOut(stored?.bookings, txnId, patch);
            const edited = await transaction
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
                        notInArray(accountingRun.status, [
                            ...LOCKED_RUN_STATUSES,
                        ]),
                        sql`coalesce(${accountingRun.outcomes} -> ${txnId} ->> 'status', '') <> ${POSTED_OUTCOME}`,
                        sql`coalesce(${accountingRun.outcomes} -> ${txnId} ->> 'mayBePosted', '') <> 'true'`,
                    ),
                )
                .returning({ id: accountingRun.id });
            return edited.length > 0;
        });
        if (isEdited) return;
        const run = await this.get(id, userId);
        if (!run) {
            throw new ExplainedError(errorText('accounting.runNotFound'));
        }
        throw new ExplainedError(
            bookingLock(run, txnId) ?? errorText('accounting.runChanged'),
        );
    }
}

function assertNoRefundOut(
    bookings: readonly Booking[] | undefined,
    txnId: string,
    patch: Partial<Booking>,
): void {
    if (patch.direction === undefined && patch.isRefund === undefined) return;
    const booking = bookings?.find((stored) => stored.txnId === txnId);
    const direction = patch.direction ?? booking?.direction;
    const isRefund = patch.isRefund ?? booking?.isRefund;
    if (direction === 'OUT' && isRefund === true) {
        throw new ExplainedError(errorText('accounting.refundOut'));
    }
}

function moneyOf(condition: SQL): SQL {
    return sql`(select coalesce(sum((entry.element ->> 'amountEur')::numeric) filter (where ${condition}), 0) from jsonb_array_elements(${accountingRun.bookings}) as entry(element))`;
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
        filter.counterpart === undefined
            ? undefined
            : sql`exists (select 1 from jsonb_array_elements(${accountingRun.bookings}) as entry(element) where strpos(lower(entry.element ->> 'counterpartName'), lower(${filter.counterpart})) > 0)`,
        statusCondition(filter.status),
    );
}

function statusCondition(status: RunListStatus | undefined) {
    switch (status) {
        case 'failed':
        case 'partial':
        case 'planned':
        case 'posted': {
            return eq(accountingRun.status, status);
        }
        case INTERRUPTED_STATUS: {
            return and(
                eq(accountingRun.status, 'posting'),
                lte(accountingRun.updatedAt, interruptedBefore()),
            );
        }
        case 'posting': {
            return and(
                eq(accountingRun.status, status),
                gt(accountingRun.updatedAt, interruptedBefore()),
            );
        }
        case undefined: {
            return;
        }
    }
}

export const accountingRunRepo = new AccountingRunRepo();

function summaryWith(failure: null | RunFailure) {
    return sql`(${accountingRun.summary} - 'errorText') || ${JSON.stringify({ errorText: failure?.errorText })}::jsonb`;
}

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
        summary: readRunSummary(row.summary),
        updatedAt: row.updatedAt,
        userId: UserId(row.userId),
    };
}
