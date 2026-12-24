import { and, eq, ne } from 'drizzle-orm';
import 'server-only';
import { z } from 'zod';

import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import {
    compareText,
    latestIsoDateAnywhere,
    type RuleViolationKind,
    ViolationSource,
} from '~/lib/prop-accounts';
import {
    type OwnedAccountRef,
    PropAccountRepo,
    type PropDatabase,
    PropQuotaGuard,
} from '~/lib/prop-accounts/server';
import {
    okOutputSchema,
    PropMutationRejection,
    PropQuota,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import {
    entityIdSchema,
    violationCreateSchema,
    violationListSchema,
    violationUpdateSchema,
} from '~/lib/schemas/propAccounts';
import { propRuleViolationOutputSchema } from '~/lib/schemas/propRecordOutputs';
import { createTRPCRouter } from '~/server/api/trpc';
import {
    propRuleViolation,
    type PropRuleViolationRow,
} from '~/server/db/schemas/prop';

import {
    ownedReferenceOrThrow,
    propMutationProcedure,
    PropMutationRejectionError,
    propProcedure,
    PropRouterBucket,
    returnedRowOrThrow,
} from './mutationGuard';

const mutation = propMutationProcedure(PropRouterBucket.Violation);

interface ViolationLinks {
    readonly decisionId: null | string;
    readonly occurredOn: string;
}

export const propViolationRouter = createTRPCRouter({
    create: mutation
        .input(violationCreateSchema)
        .output(propRuleViolationOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const account = await ownedReferenceOrThrow(
                    () =>
                        repo.loadOwnedAccountRefOrThrow(input.accountId, true),
                    errorText('propAccounts.notOwned.violationAccount'),
                );
                await assertViolationLinks(repo, account, input);
                const existing = await existingDecisionViolation(
                    tx,
                    ctx.userId,
                    input,
                );
                if (existing !== null) return existing;
                await quotas.assertWithin(PropQuota.Violations, 1);
                const [row] = await tx
                    .insert(propRuleViolation)
                    .values({
                        ...input,
                        source: ViolationSource.Manual,
                        userId: ctx.userId,
                    })
                    .returning();
                return returnedRowOrThrow(row, PropRecord.Violation);
            }),
        ),

    list: propProcedure
        .input(violationListSchema)
        .output(z.array(propRuleViolationOutputSchema))
        .query(({ ctx, input }) =>
            new PropAccountRepo(ctx.db, ctx.userId).listViolations(
                input.accountId,
                input.occurredFrom,
            ),
        ),

    remove: mutation
        .input(entityIdSchema)
        .output(okOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const repo = new PropAccountRepo(tx, ctx.userId);
                const violation = await repo.loadOwnedViolationOrThrow(
                    input.id,
                );
                await tx
                    .delete(propRuleViolation)
                    .where(ownedViolation(violation.id, ctx.userId));
                return { ok: true as const };
            }),
        ),

    update: mutation
        .input(violationUpdateSchema)
        .output(propRuleViolationOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const repo = new PropAccountRepo(tx, ctx.userId);
                const violation = await repo.loadOwnedViolationOrThrow(
                    input.id,
                );
                const account = await repo.loadOwnedAccountRefOrThrow(
                    violation.accountId,
                    true,
                );
                await assertViolationLinks(repo, account, input);
                const duplicate = await existingDecisionViolation(
                    tx,
                    ctx.userId,
                    { ...input, accountId: violation.accountId },
                    violation.id,
                );
                if (duplicate !== null) {
                    const kind = errorText(
                        `propAccounts.ruleViolationKind.${input.kind}`,
                    );
                    throw new PropMutationRejectionError(
                        PropMutationRejection.RecordInUse,
                        errorText('propAccounts.violation.duplicate', {
                            kind: errorTextList([kind]),
                        }),
                    );
                }
                const [row] = await tx
                    .update(propRuleViolation)
                    .set({
                        costCents: input.costCents,
                        decisionId: input.decisionId,
                        kind: input.kind,
                        note: input.note,
                        occurredOn: input.occurredOn,
                        updatedAt: new Date(),
                    })
                    .where(ownedViolation(violation.id, ctx.userId))
                    .returning();
                return returnedRowOrThrow(row, PropRecord.Violation);
            }),
        ),
});

async function assertViolationLinks(
    repo: PropAccountRepo,
    account: Pick<OwnedAccountRef, 'id' | 'purchasedOn'>,
    links: ViolationLinks,
): Promise<void> {
    if (compareText(links.occurredOn, account.purchasedOn) < 0) {
        throw new PropMutationRejectionError(
            PropMutationRejection.OutOfOrderEvent,
            errorText('propAccounts.violation.beforePurchase', {
                purchasedOn: account.purchasedOn,
                violationOn: links.occurredOn,
            }),
        );
    }
    if (compareText(links.occurredOn, latestIsoDateAnywhere(new Date())) > 0) {
        throw new PropMutationRejectionError(
            PropMutationRejection.FutureDate,
            errorText('propAccounts.violation.inFuture', {
                violationOn: links.occurredOn,
            }),
        );
    }
    const { decisionId } = links;
    if (decisionId === null) return;
    const decision = await ownedReferenceOrThrow(
        () => repo.loadOwnedDecisionOrThrow(decisionId),
        errorText('propAccounts.notOwned.decision'),
    );
    if (decision.accountId !== account.id) {
        throw new PropMutationRejectionError(
            PropMutationRejection.DecisionOfOtherAccount,
            errorText('propAccounts.violation.otherAccount'),
        );
    }
    if (compareText(links.occurredOn, decision.decidedOn) < 0) {
        throw new PropMutationRejectionError(
            PropMutationRejection.OutOfOrderEvent,
            errorText('propAccounts.violation.beforeDecision', {
                decidedOn: decision.decidedOn,
                violationOn: links.occurredOn,
            }),
        );
    }
}

async function existingDecisionViolation(
    database: PropDatabase,
    userId: string,
    violation: Pick<ViolationLinks, 'decisionId'> & {
        readonly accountId: string;
        readonly kind: RuleViolationKind;
    },
    excludingId?: string,
): Promise<null | PropRuleViolationRow> {
    const { decisionId } = violation;
    if (decisionId === null) return null;
    const [row = null] = await database
        .select()
        .from(propRuleViolation)
        .where(
            and(
                eq(propRuleViolation.userId, userId),
                eq(propRuleViolation.accountId, violation.accountId),
                eq(propRuleViolation.decisionId, decisionId),
                eq(propRuleViolation.kind, violation.kind),
                excludingId === undefined
                    ? undefined
                    : ne(propRuleViolation.id, excludingId),
            ),
        )
        .limit(1);
    return row;
}

function ownedViolation(id: string, userId: string) {
    return and(
        eq(propRuleViolation.id, id),
        eq(propRuleViolation.userId, userId),
    );
}
