import { and, eq } from 'drizzle-orm';
import 'server-only';
import { z } from 'zod';

import {
    type AccountEventChange,
    accountStageOn,
    AccountTracking,
    isLedgerOnlySnapshotField,
    NO_RECORDED_STAGE_STARTS,
} from '~/lib/prop-accounts';
import {
    type OwnedAccount,
    PropAccountRepo,
    type PropDatabase,
    PropQuotaGuard,
} from '~/lib/prop-accounts/server';
import { type Plan } from '~/lib/prop-calculator';
import {
    okOutputSchema,
    PropQuota,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import {
    accountIdSchema,
    entityIdSchema,
    snapshotBulkCreateSchema,
    snapshotCreateSchema,
    snapshotUpdateSchema,
} from '~/lib/schemas/propAccounts';
import { propAccountSnapshotOutputSchema } from '~/lib/schemas/propRecordOutputs';
import { createTRPCRouter } from '~/server/api/trpc';
import {
    propAccountSnapshot,
    propDpAdvice,
    propSizingDecision,
} from '~/server/db/schemas/prop';

import {
    assertModeledForOperation,
    ModeledOperation,
    propMutationProcedure,
    propProcedure,
    PropRouterBucket,
    resolvedPlanOrThrow,
    returnedRowOrThrow,
} from './mutationGuard';
import {
    assertNotStored,
    assertPlausible,
    assertRequiredFields,
    SnapshotRemedy,
    type StagedSnapshot,
} from './snapshotGuards';
import { loadStageStarts } from './stageStarts';

type SnapshotInput = z.output<typeof snapshotCreateSchema>;

type SnapshotUpdate = z.output<typeof snapshotUpdateSchema>;

const SNAPSHOT_RECORD_KEYS: ReadonlySet<string> = new Set<keyof SnapshotInput>([
    'accountId',
    'source',
]);

const SNAPSHOT_EDITABLE_FIELDS = snapshotUpdateSchema
    .omit({ id: true })
    .keyof().options;

const mutation = propMutationProcedure(PropRouterBucket.Snapshot);

export async function assertStoredSnapshotsFit(
    repo: PropAccountRepo,
    database: PropDatabase,
    userId: string,
    account: OwnedAccount,
    plan: Plan,
): Promise<void> {
    const snapshots = await repo.listSnapshotsForAccount(account.id);
    if (snapshots.length === 0) return;
    const recorded = await loadStageStarts(
        database,
        userId,
        new Map([[account.id, account]]),
    );
    const stageStarts = recorded.get(account.id) ?? NO_RECORDED_STAGE_STARTS;
    const staged = snapshots.map((snapshot): StagedSnapshot => ({
        account,
        plan,
        snapshot,
        stage: accountStageOn(account, plan, stageStarts, snapshot.asOf),
    }));
    assertRequiredFields(staged, SnapshotRemedy.Upgrade);
    assertPlausible(staged, SnapshotRemedy.Upgrade);
}

function assertLedgerOnlyFields(
    input: readonly SnapshotInput[],
    accounts: ReadonlyMap<string, OwnedAccount>,
): void {
    for (const snapshot of input) {
        const account = accounts.get(snapshot.accountId);
        if (account?.tracking !== AccountTracking.LedgerOnly) continue;
        const hasPlanField = Object.entries(snapshot).some(
            ([field, value]) =>
                value !== null &&
                !SNAPSHOT_RECORD_KEYS.has(field) &&
                !isLedgerOnlySnapshotField(field),
        );
        if (hasPlanField) {
            assertModeledForOperation(
                account,
                ModeledOperation.PlanSnapshotFields,
            );
        }
    }
}

async function assertStorable(
    database: PropDatabase,
    userId: string,
    input: readonly SnapshotInput[],
    accounts: ReadonlyMap<string, OwnedAccount>,
): Promise<void> {
    assertLedgerOnlyFields(input, accounts);
    const staged = await stagedSnapshots(database, userId, input, accounts);
    assertRequiredFields(staged, SnapshotRemedy.None);
    assertPlausible(staged, SnapshotRemedy.None);
}

function snapshotChanges(
    stored: SnapshotUpdate,
    next: SnapshotUpdate,
): AccountEventChange[] {
    return SNAPSHOT_EDITABLE_FIELDS.filter(
        (field) => stored[field] !== next[field],
    ).map((field) => ({
        field: `snapshot.${field}`,
        from: stored[field],
        to: next[field],
    }));
}

async function stagedSnapshots(
    database: PropDatabase,
    userId: string,
    input: readonly SnapshotInput[],
    accounts: ReadonlyMap<string, OwnedAccount>,
): Promise<readonly StagedSnapshot[]> {
    const stageStarts = await loadStageStarts(database, userId, accounts);
    return input.flatMap((snapshot): StagedSnapshot[] => {
        const account = accounts.get(snapshot.accountId);
        if (account?.tracking !== AccountTracking.Modeled) return [];
        const plan = resolvedPlanOrThrow(account);
        const stage = accountStageOn(
            account,
            plan,
            stageStarts.get(account.id) ?? NO_RECORDED_STAGE_STARTS,
            snapshot.asOf,
        );
        return [{ account, plan, snapshot, stage }];
    });
}

export const propSnapshotRouter = createTRPCRouter({
    bulkCreate: mutation
        .input(snapshotBulkCreateSchema)
        .output(z.array(propAccountSnapshotOutputSchema))
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const accounts = await repo.loadOwnedAccountsOrThrow(
                    input.map((snapshot) => snapshot.accountId),
                );
                await assertStorable(tx, ctx.userId, input, accounts);
                await assertNotStored(tx, ctx.userId, input, accounts);
                await quotas.assertWithin(PropQuota.Snapshots, input.length);
                return tx
                    .insert(propAccountSnapshot)
                    .values(
                        input.map((snapshot) => ({
                            ...snapshot,
                            userId: ctx.userId,
                        })),
                    )
                    .returning();
            }),
        ),

    create: mutation
        .input(snapshotCreateSchema)
        .output(propAccountSnapshotOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const account = await repo.loadOwnedAccountOrThrow(
                    input.accountId,
                );
                await assertStorable(
                    tx,
                    ctx.userId,
                    [input],
                    new Map([[account.id, account]]),
                );
                await quotas.assertWithin(PropQuota.Snapshots, 1);
                const [row] = await tx
                    .insert(propAccountSnapshot)
                    .values({ ...input, userId: ctx.userId })
                    .returning();
                return returnedRowOrThrow(row, PropRecord.Snapshot);
            }),
        ),

    latestForAll: propProcedure
        .output(z.array(propAccountSnapshotOutputSchema))
        .query(({ ctx }) =>
            new PropAccountRepo(ctx.db, ctx.userId).latestSnapshots(),
        ),

    latestTwoForAll: propProcedure
        .output(z.array(propAccountSnapshotOutputSchema))
        .query(({ ctx }) =>
            new PropAccountRepo(ctx.db, ctx.userId).latestTwoSnapshots(),
        ),

    listForAccount: propProcedure
        .input(accountIdSchema)
        .output(z.array(propAccountSnapshotOutputSchema))
        .query(({ ctx, input }) =>
            new PropAccountRepo(ctx.db, ctx.userId).listSnapshotsForAccount(
                input.id,
            ),
        ),

    remove: mutation
        .input(entityIdSchema)
        .output(okOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const snapshot = await repo.loadOwnedSnapshotOrThrow(input.id);
                const account = await repo.loadOwnedAccountOrThrow(
                    snapshot.accountId,
                );
                await quotas.assertWithin(PropQuota.Events, 1);
                const now = new Date();
                await tx
                    .update(propSizingDecision)
                    .set({ snapshotId: null, updatedAt: now })
                    .where(
                        and(
                            eq(propSizingDecision.userId, ctx.userId),
                            eq(
                                propSizingDecision.accountId,
                                snapshot.accountId,
                            ),
                            eq(propSizingDecision.snapshotId, snapshot.id),
                        ),
                    );
                await tx
                    .delete(propAccountSnapshot)
                    .where(
                        and(
                            eq(propAccountSnapshot.id, snapshot.id),
                            eq(propAccountSnapshot.userId, ctx.userId),
                        ),
                    );
                await repo.recordEdits(
                    [
                        {
                            accountId: snapshot.accountId,
                            changes: [
                                {
                                    field: 'snapshot.asOf',
                                    from: snapshot.asOf,
                                    to: null,
                                },
                                {
                                    field: 'snapshot.balanceCents',
                                    from: snapshot.balanceCents,
                                    to: null,
                                },
                            ],
                            purchasedOn: account.purchasedOn,
                        },
                    ],
                    now,
                );
                return { ok: true as const };
            }),
        ),

    update: mutation
        .input(snapshotUpdateSchema)
        .output(propAccountSnapshotOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const snapshot = await repo.loadOwnedSnapshotOrThrow(input.id);
                const account = await repo.loadOwnedAccountOrThrow(
                    snapshot.accountId,
                );
                const { id, ...values } = input;
                await assertStorable(
                    tx,
                    ctx.userId,
                    [
                        {
                            ...values,
                            accountId: account.id,
                            source: snapshot.source,
                        },
                    ],
                    new Map([[account.id, account]]),
                );
                const changes = snapshotChanges(snapshot, input);
                if (changes.length === 0) return snapshot;
                await quotas.assertWithin(PropQuota.Events, 1);
                const now = new Date();
                const [row] = await tx
                    .update(propAccountSnapshot)
                    .set({ ...values, updatedAt: now })
                    .where(
                        and(
                            eq(propAccountSnapshot.id, id),
                            eq(propAccountSnapshot.userId, ctx.userId),
                        ),
                    )
                    .returning();
                const updated = returnedRowOrThrow(row, PropRecord.Snapshot);
                await tx
                    .delete(propDpAdvice)
                    .where(
                        and(
                            eq(propDpAdvice.userId, ctx.userId),
                            eq(propDpAdvice.accountId, account.id),
                            eq(propDpAdvice.snapshotId, id),
                        ),
                    );
                await repo.recordEdits(
                    [
                        {
                            accountId: account.id,
                            changes,
                            purchasedOn: account.purchasedOn,
                        },
                    ],
                    now,
                );
                return updated;
            }),
        ),
});
