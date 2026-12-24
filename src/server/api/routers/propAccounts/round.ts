import { and, eq } from 'drizzle-orm';
import 'server-only';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    compareText,
    RoundStatus,
    usdCents,
    type UsdCents,
    usdCentsToDollars,
} from '~/lib/prop-accounts';
import { roundBudgetStatus } from '~/lib/prop-accounts/bankroll';
import { signedFeeCents } from '~/lib/prop-accounts/metrics';
import {
    PropAccountRepo,
    PropQuotaGuard,
    readAccount,
} from '~/lib/prop-accounts/server';
import {
    okOutputSchema,
    PropMutationRejection,
    PropQuota,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import {
    entityIdSchema,
    roundAssignSchema,
    roundCloseSchema,
    roundCreateSchema,
    roundUpdateSchema,
} from '~/lib/schemas/propAccounts';
import {
    propAccountOutputSchema,
    propRoundOutputSchema,
} from '~/lib/schemas/propRecordOutputs';
import { createTRPCRouter } from '~/server/api/trpc';
import {
    propAccount,
    propRound,
    type PropRoundRow,
} from '~/server/db/schemas/prop';

import {
    assertExternalFirmOwned,
    ownedReferenceOrThrow,
    propMutationProcedure,
    PropMutationRejectionError,
    propProcedure,
    PropRouterBucket,
    returnedRowOrThrow,
} from './mutationGuard';

const mutation = propMutationProcedure(PropRouterBucket.Round);
const ROUND_NOT_OWNED = errorText('propAccounts.notOwned.round');

export const propRoundRouter = createTRPCRouter({
    assign: mutation
        .input(roundAssignSchema)
        .output(propAccountOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const stored = await repo.loadOwnedAccountOrThrow(
                    input.accountId,
                    true,
                );
                if (input.roundId === stored.roundId) return stored;
                await assertRoundAcceptsMembership(
                    repo,
                    input.roundId,
                    input.overrideRoundBudget,
                );
                await quotas.assertWithin(PropQuota.Events, 1);
                const now = new Date();
                const [row] = await tx
                    .update(propAccount)
                    .set({ roundId: input.roundId, updatedAt: now })
                    .where(ownedAccount(stored.id, ctx.userId))
                    .returning();
                await repo.recordEdits(
                    [
                        {
                            accountId: stored.id,
                            changes: [
                                {
                                    field: 'roundId',
                                    from: stored.roundId,
                                    to: input.roundId,
                                },
                            ],
                            purchasedOn: stored.purchasedOn,
                        },
                    ],
                    now,
                );
                return readAccount(returnedRowOrThrow(row, PropRecord.Account));
            }),
        ),

    close: mutation
        .input(roundCloseSchema)
        .output(propRoundOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const repo = new PropAccountRepo(tx, ctx.userId);
                const round = await repo.loadOwnedRoundOrThrow(input.id, true);
                if (round.closedOn !== null) {
                    throw new PropMutationRejectionError(
                        PropMutationRejection.RoundClosed,
                        errorText('propAccounts.round.alreadyClosed', {
                            closedOn: round.closedOn,
                            round: round.label,
                        }),
                    );
                }
                assertClosesAfterOpening(round, round.openedOn, input.closedOn);
                const [row] = await tx
                    .update(propRound)
                    .set({
                        closedOn: input.closedOn,
                        status: RoundStatus.Closed,
                        updatedAt: new Date(),
                    })
                    .where(ownedRound(round.id, ctx.userId))
                    .returning();
                return returnedRowOrThrow(row, PropRecord.Round);
            }),
        ),

    create: mutation
        .input(roundCreateSchema)
        .output(propRoundOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                await assertExternalFirmOwned(repo, input.externalFirmId);
                await quotas.assertWithin(PropQuota.Rounds, 1);
                const [row] = await tx
                    .insert(propRound)
                    .values({
                        ...input,
                        closedOn: null,
                        status: RoundStatus.Open,
                        userId: ctx.userId,
                    })
                    .returning();
                return returnedRowOrThrow(row, PropRecord.Round);
            }),
        ),

    list: propProcedure
        .output(z.array(propRoundOutputSchema))
        .query(({ ctx }) =>
            new PropAccountRepo(ctx.db, ctx.userId).listRounds(),
        ),

    remove: mutation
        .input(entityIdSchema)
        .output(okOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const repo = new PropAccountRepo(tx, ctx.userId);
                const round = await repo.loadOwnedRoundOrThrow(input.id, true);
                if (await repo.isRoundInUse(round.id)) {
                    throw new PropMutationRejectionError(
                        PropMutationRejection.RecordInUse,
                        errorText('propAccounts.round.inUse', {
                            round: round.label,
                        }),
                    );
                }
                await tx
                    .delete(propRound)
                    .where(ownedRound(round.id, ctx.userId));
                return { ok: true as const };
            }),
        ),

    update: mutation
        .input(roundUpdateSchema)
        .output(propRoundOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const repo = new PropAccountRepo(tx, ctx.userId);
                const round = await repo.loadOwnedRoundOrThrow(input.id, true);
                await assertExternalFirmOwned(repo, input.externalFirmId);
                if (round.closedOn !== null) {
                    assertClosesAfterOpening(
                        round,
                        input.openedOn,
                        round.closedOn,
                    );
                }
                const [row] = await tx
                    .update(propRound)
                    .set({
                        budgetCents: input.budgetCents,
                        externalFirmId: input.externalFirmId,
                        firmId: input.firmId,
                        label: input.label,
                        notes: input.notes,
                        openedOn: input.openedOn,
                        updatedAt: new Date(),
                    })
                    .where(ownedRound(round.id, ctx.userId))
                    .returning();
                return returnedRowOrThrow(row, PropRecord.Round);
            }),
        ),
});

export async function assertRoundAcceptsMembership(
    repo: PropAccountRepo,
    roundId: null | string,
    shouldOverrideRoundBudget: boolean,
): Promise<void> {
    if (roundId === null) return;
    const round = await loadOpenOwnedRoundOrThrow(repo, roundId);
    if (shouldOverrideRoundBudget) return;
    await assertRoundWithinBudget(repo, round);
}

export async function assertRoundWithinBudget(
    repo: PropAccountRepo,
    round: Pick<PropRoundRow, 'budgetCents' | 'id' | 'label'>,
): Promise<void> {
    const spentCents = await roundSpentCents(repo, round.id);
    if (!roundBudgetStatus(round.budgetCents, spentCents).isSpent) return;
    const budgetCents = usdCents(round.budgetCents ?? 0);
    throw new PropMutationRejectionError(
        PropMutationRejection.RoundBudgetExceeded,
        errorText('propAccounts.round.budgetSpent', {
            budget: usdCentsToDollars(budgetCents),
            round: round.label,
            spent: usdCentsToDollars(spentCents),
        }),
    );
}

export async function loadOpenOwnedRoundOrThrow(
    repo: PropAccountRepo,
    roundId: string,
): Promise<PropRoundRow> {
    const round = await ownedReferenceOrThrow(
        () => repo.loadOwnedRoundOrThrow(roundId, true),
        ROUND_NOT_OWNED,
    );
    if (round.status !== RoundStatus.Open) {
        throw new PropMutationRejectionError(
            PropMutationRejection.RoundClosed,
            errorText('propAccounts.round.closed', { round: round.label }),
        );
    }
    return round;
}

function assertClosesAfterOpening(
    round: Pick<PropRoundRow, 'label'>,
    openedOn: string,
    closedOn: string,
): void {
    if (compareText(closedOn, openedOn) >= 0) return;
    throw new PropMutationRejectionError(
        PropMutationRejection.OutOfOrderEvent,
        errorText('propAccounts.round.closesBeforeOpening', {
            closedOn,
            openedOn,
            round: round.label,
        }),
    );
}

function ownedAccount(id: string, userId: string) {
    return and(eq(propAccount.id, id), eq(propAccount.userId, userId));
}

function ownedRound(id: string, userId: string) {
    return and(eq(propRound.id, id), eq(propRound.userId, userId));
}

async function roundSpentCents(
    repo: PropAccountRepo,
    roundId: string,
): Promise<UsdCents> {
    const members = await repo.listAccountRefsInRound(roundId);
    if (members.length === 0) return usdCents(0);
    const fees = await Promise.all(
        members.map((member) => repo.listFees(member.id)),
    );
    const spent = fees
        .flat()
        .reduce((sum, fee) => sum + signedFeeCents(fee), 0);
    return usdCents(spent);
}
