import { and, eq } from 'drizzle-orm';
import 'server-only';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    type AccountEventChange,
    AccountEventKind,
    type AccountLifecycleState,
    AccountStage,
    AccountStatus,
    AccountTracking,
    applyLifecycleEvent,
    compareText,
    exclusivityAccountsOf,
    type ExclusivitySibling,
    isExclusivitySiblingReadable,
    LEDGER_ONLY_LIFECYCLE_FACTS,
    ledgerOnlyLifecycleRejectionError,
    LifecycleOutcomeKind,
    lifecycleRejectionError,
    liveExclusivityEffectsOf,
    type PlanLifecycleFacts,
    suspendedAccountIdsOf,
} from '~/lib/prop-accounts';
import {
    type OwnedAccount,
    PropAccountRepo,
    PropQuotaGuard,
    readEvent,
} from '~/lib/prop-accounts/server';
import { type FirmId, parseFirmId, type Plan } from '~/lib/prop-calculator';
import {
    PropMutationRejection,
    PropQuota,
    PropRecord,
} from '~/lib/schemas/propAccountOutputs';
import {
    accountIdSchema,
    eventListSchema,
    eventRecordSchema,
} from '~/lib/schemas/propAccounts';
import { propAccountEventOutputSchema } from '~/lib/schemas/propRecordOutputs';
import { createTRPCRouter } from '~/server/api/trpc';
import { propAccount, propAccountEvent } from '~/server/db/schemas/prop';

import {
    assertLiveStartsDocumented,
    impliedPassBound,
    ownedReferenceOrThrow,
    propMutationProcedure,
    PropMutationRejectionError,
    propProcedure,
    PropRouterBucket,
    resolvedPlanOrThrow,
    returnedRowOrThrow,
} from './mutationGuard';

const mutation = propMutationProcedure(PropRouterBucket.Event);

export const propEventRouter = createTRPCRouter({
    list: propProcedure
        .input(eventListSchema)
        .output(z.array(propAccountEventOutputSchema))
        .query(({ ctx, input }) =>
            new PropAccountRepo(ctx.db, ctx.userId).listEvents(input),
        ),

    listForAccount: propProcedure
        .input(accountIdSchema)
        .output(z.array(propAccountEventOutputSchema))
        .query(({ ctx, input }) =>
            new PropAccountRepo(ctx.db, ctx.userId).listEventsForAccount(
                input.id,
            ),
        ),

    record: mutation
        .input(eventRecordSchema)
        .output(propAccountEventOutputSchema)
        .mutation(({ ctx, input }) =>
            ctx.db.transaction(async (tx) => {
                const quotas = await PropQuotaGuard.acquire(tx, ctx.userId);
                const repo = new PropAccountRepo(tx, ctx.userId);
                const firmAccounts =
                    input.kind === AccountEventKind.MovedLive
                        ? await lockedFirmAccountsOf(repo, input.accountId)
                        : [];
                const stored = await repo.loadOwnedAccountOrThrow(
                    input.accountId,
                    true,
                );
                const confirmedIds = input.confirmedExclusivityAccountIds ?? [];
                const siblings = await lockedSiblingsOf(repo, confirmedIds);
                const plan = lifecyclePlanOf(stored);
                const facts = plan ?? LEDGER_ONLY_LIFECYCLE_FACTS;
                const outcome = applyLifecycleEvent(facts, stored, input.kind);
                if (outcome.kind === LifecycleOutcomeKind.Rejected) {
                    throw new PropMutationRejectionError(
                        PropMutationRejection.LifecycleTransition,
                        plan === null
                            ? ledgerOnlyLifecycleRejectionError(
                                  outcome.reason,
                                  stored.stage,
                              )
                            : lifecycleRejectionError(outcome.reason, {
                                  facts: plan,
                                  stage: stored.stage,
                              }),
                        outcome.reason,
                    );
                }
                if (
                    plan !== null &&
                    outcome.state.stage === AccountStage.Live &&
                    stored.stage !== AccountStage.Live
                ) {
                    assertLiveStartsDocumented([
                        { account: stored, label: stored.label, plan },
                    ]);
                }
                assertInOrder(
                    stored,
                    await repo.latestLifecycleEventOn(stored.id),
                    await impliedPassBound(repo, stored, facts),
                    input.occurredOn,
                );
                const movedLive: MovedLiveAccount = {
                    account: stored,
                    plan,
                    state: outcome.state,
                };
                const suspensions = await suspensionsOf({
                    movedLive,
                    occurredOn: input.occurredOn,
                    repo,
                    required:
                        input.kind === AccountEventKind.MovedLive
                            ? requiredSuspensionsOf(movedLive, firmAccounts)
                            : new Map(),
                    siblings,
                });
                await quotas.assertWithin(
                    PropQuota.Events,
                    1 + suspensions.length,
                );
                const changes: AccountEventChange[] = [
                    {
                        field: 'stage',
                        from: stored.stage,
                        to: outcome.state.stage,
                    },
                    {
                        field: 'status',
                        from: stored.status,
                        to: outcome.state.status,
                    },
                ].filter((change) => change.from !== change.to);
                if (changes.length > 0) {
                    await tx
                        .update(propAccount)
                        .set({
                            stage: outcome.state.stage,
                            status: outcome.state.status,
                            updatedAt: new Date(),
                        })
                        .where(
                            and(
                                eq(propAccount.id, stored.id),
                                eq(propAccount.userId, ctx.userId),
                            ),
                        );
                }
                const [row] = await tx
                    .insert(propAccountEvent)
                    .values({
                        accountId: stored.id,
                        detail: {
                            bustCause: input.bustCause,
                            changes,
                            note: input.note,
                        },
                        kind: input.kind,
                        occurredOn: input.occurredOn,
                        userId: ctx.userId,
                    })
                    .returning();
                for (const suspension of suspensions) {
                    await tx
                        .update(propAccount)
                        .set({
                            status: AccountStatus.Suspended,
                            updatedAt: new Date(),
                        })
                        .where(
                            and(
                                eq(propAccount.id, suspension.account.id),
                                eq(propAccount.userId, ctx.userId),
                            ),
                        );
                    await tx.insert(propAccountEvent).values({
                        accountId: suspension.account.id,
                        detail: {
                            changes: [
                                {
                                    field: 'status',
                                    from: suspension.account.status,
                                    to: AccountStatus.Suspended,
                                },
                            ],
                            note: `Suspended because "${stored.label}" moved live and the firm's verified policy takes its other accounts out of play while live`,
                        },
                        kind: AccountEventKind.Suspended,
                        occurredOn: input.occurredOn,
                        userId: ctx.userId,
                    });
                }
                return readEvent(returnedRowOrThrow(row, PropRecord.Event));
            }),
        ),
});

type ListedSiblingRow = Awaited<
    ReturnType<PropAccountRepo['listAccounts']>
>[number];

interface LockedSibling {
    readonly account: OwnedAccount;
    readonly facts: PlanLifecycleFacts;
    readonly firmId: FirmId | undefined;
    readonly plan: null | Plan;
}

interface MovedLiveAccount {
    readonly account: OwnedAccount;
    readonly plan: null | Plan;
    readonly state: AccountLifecycleState;
}

interface Suspension {
    readonly account: OwnedAccount;
}

function assertInOrder(
    stored: OwnedAccount,
    latestEventOn: null | string,
    impliedPassOn: null | string,
    occurredOn: string,
): void {
    if (compareText(occurredOn, stored.purchasedOn) < 0) {
        throw new PropMutationRejectionError(
            PropMutationRejection.OutOfOrderEvent,
            errorText('propAccounts.event.beforePurchase', {
                eventOn: occurredOn,
                purchasedOn: stored.purchasedOn,
            }),
        );
    }
    if (latestEventOn !== null && compareText(occurredOn, latestEventOn) < 0) {
        throw new PropMutationRejectionError(
            PropMutationRejection.OutOfOrderEvent,
            errorText('propAccounts.event.beforeLatest', {
                eventOn: occurredOn,
                latestOn: latestEventOn,
            }),
        );
    }
    if (impliedPassOn !== null && compareText(occurredOn, impliedPassOn) < 0) {
        throw new PropMutationRejectionError(
            PropMutationRejection.OutOfOrderEvent,
            errorText('propAccounts.event.beforeFunded', {
                eventOn: occurredOn,
                fundedOn: impliedPassOn,
            }),
        );
    }
}

function exclusivityRejection(message: string): PropMutationRejectionError {
    return new PropMutationRejectionError(
        PropMutationRejection.ExclusivityNotConfirmed,
        message,
    );
}

function lifecyclePlanOf(stored: OwnedAccount): null | Plan {
    switch (stored.tracking) {
        case AccountTracking.LedgerOnly: {
            return null;
        }
        case AccountTracking.Modeled: {
            return resolvedPlanOrThrow(stored);
        }
    }
}

function listedSiblingOf(
    account: ListedSiblingRow,
    firmId: FirmId,
): ExclusivitySibling {
    return {
        firmId,
        id: account.id,
        isArchived: account.archivedAt !== null,
        plan: null,
        stage: account.stage,
        status: account.status,
    };
}

async function lockedFirmAccountsOf(
    repo: PropAccountRepo,
    accountId: string,
): Promise<readonly ListedSiblingRow[]> {
    const plan = lifecyclePlanOf(await repo.loadOwnedAccountOrThrow(accountId));
    return plan === null ? [] : repo.lockFirmAccountsInIdOrder(plan.id.firm);
}

function lockedSiblingOf(sibling: LockedSibling): ExclusivitySibling {
    return {
        firmId: sibling.firmId,
        id: sibling.account.id,
        isArchived: sibling.account.archivedAt !== null,
        plan: sibling.plan,
        stage: sibling.account.stage,
        status: sibling.account.status,
    };
}

async function lockedSiblingsOf(
    repo: PropAccountRepo,
    ids: readonly string[],
): Promise<readonly LockedSibling[]> {
    const loaded = new Map<string, LockedSibling>();
    for (const id of ids.toSorted(compareText)) {
        const account = await ownedReferenceOrThrow(
            () => repo.loadOwnedAccountOrThrow(id, true),
            errorText('propAccounts.notOwned.confirmedAccount'),
        );
        const plan = lifecyclePlanOf(account);
        loaded.set(id, {
            account,
            facts: plan ?? LEDGER_ONLY_LIFECYCLE_FACTS,
            firmId: plan === null ? storedFirmIdOf(account) : plan.id.firm,
            plan,
        });
    }
    return ids.flatMap((id) => {
        const sibling = loaded.get(id);
        return sibling === undefined ? [] : [sibling];
    });
}

function requiredSuspensionsOf(
    movedLive: MovedLiveAccount,
    firmAccounts: readonly ListedSiblingRow[],
): ReadonlyMap<string, string> {
    const { plan } = movedLive;
    if (plan === null) return new Map();
    const others = firmAccounts.filter(
        (account) =>
            account.id !== movedLive.account.id &&
            account.archivedAt === null &&
            isExclusivitySiblingReadable(account),
    );
    const suspendedIds = suspendSetOf(
        movedLive,
        others.map((account) => listedSiblingOf(account, plan.id.firm)),
    );
    return new Map(
        others
            .filter((account) => suspendedIds.has(account.id))
            .map((account) => [account.id, account.label] as const),
    );
}

function storedFirmIdOf(account: OwnedAccount): FirmId | undefined {
    return account.firmId === null ? undefined : parseFirmId(account.firmId);
}

function suspendSetOf(
    movedLive: MovedLiveAccount,
    siblings: readonly ExclusivitySibling[],
): ReadonlySet<string> {
    const { plan } = movedLive;
    if (plan === null) return new Set();
    const accounts = exclusivityAccountsOf(
        {
            id: movedLive.account.id,
            plan,
            stage: movedLive.state.stage,
            status: movedLive.state.status,
        },
        siblings,
    );
    const outcome = liveExclusivityEffectsOf(accounts, movedLive.account.id);
    return new Set(suspendedAccountIdsOf(outcome));
}

async function suspensionsOf({
    movedLive,
    occurredOn,
    repo,
    required,
    siblings,
}: {
    readonly movedLive: MovedLiveAccount;
    readonly occurredOn: string;
    readonly repo: PropAccountRepo;
    readonly required: ReadonlyMap<string, string>;
    readonly siblings: readonly LockedSibling[];
}): Promise<readonly Suspension[]> {
    const suspendedIds = suspendSetOf(movedLive, siblings.map(lockedSiblingOf));
    const outside = siblings.find(
        (sibling) => !suspendedIds.has(sibling.account.id),
    );
    if (outside !== undefined) {
        throw exclusivityRejection(
            errorText('propAccounts.event.notSuspended', {
                account: outside.account.label,
                id: outside.account.id,
            }),
        );
    }
    const confirmedIds = new Set(siblings.map((sibling) => sibling.account.id));
    const leftOut = required
        .entries()
        .find(([accountId]) => !confirmedIds.has(accountId));
    if (leftOut !== undefined) {
        const [leftOutId, leftOutLabel] = leftOut;
        throw exclusivityRejection(
            errorText('propAccounts.event.suspensionLeftOut', {
                account: leftOutLabel,
                id: leftOutId,
            }),
        );
    }
    if (siblings.length === 0) return [];
    for (const sibling of siblings) {
        const outcome = applyLifecycleEvent(
            sibling.facts,
            sibling.account,
            AccountEventKind.Suspended,
        );
        if (outcome.kind === LifecycleOutcomeKind.Rejected) {
            throw new PropMutationRejectionError(
                PropMutationRejection.LifecycleTransition,
                sibling.plan === null
                    ? ledgerOnlyLifecycleRejectionError(
                          outcome.reason,
                          sibling.account.stage,
                      )
                    : lifecycleRejectionError(outcome.reason, {
                          facts: sibling.plan,
                          stage: sibling.account.stage,
                      }),
                outcome.reason,
            );
        }
    }
    for (const sibling of siblings) {
        assertInOrder(
            sibling.account,
            await repo.latestLifecycleEventOn(sibling.account.id),
            await impliedPassBound(repo, sibling.account, sibling.facts),
            occurredOn,
        );
    }
    return siblings.map((sibling) => ({ account: sibling.account }));
}
