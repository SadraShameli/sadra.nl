import { TRPCError } from '@trpc/server';
import 'server-only';
import { type z } from 'zod';

import {
    errorText,
    type ErrorTextList,
    errorTextList,
} from '~/lib/i18n/ErrorText';
import { isWithinRateLimit } from '~/lib/observability/rate-limit';
import {
    AccountEventKind,
    AccountStage,
    AccountTracking,
    hasMixedStages,
    impliedEvalPassOn,
    isLedgerOnlyPlanKey,
    type LedgerOnlyPlanKey,
    ledgerOnlySnapshotFieldErrors,
    type LifecycleRejection,
    liveStartEntryIssues,
    type PlanKeyInput,
    PlanKeyResolutionKind,
    type PlanLifecycleFacts,
    resolvePlanKey,
    type SnapshotEntryAccount,
    stageCountsOf,
    unresolvedPlanError,
} from '~/lib/prop-accounts';
import {
    type OwnedAccount,
    PROP_MUTATION_WINDOW_MS,
    PROP_MUTATIONS_PER_WINDOW,
    type PropAccountRepo,
    PropInvalidStoredRecordError,
    PropListTooLargeError,
    PropQuotaExceededError,
    PropRecordNotFoundError,
} from '~/lib/prop-accounts/server';
import { type Plan } from '~/lib/prop-calculator';
import {
    PropMutationRejection,
    type PropRecord,
    type PropRejection,
    type PropRejectionSource,
} from '~/lib/schemas/propAccountOutputs';
import { type accountUpdateSchema } from '~/lib/schemas/propAccounts';
import { protectedProcedure } from '~/server/api/trpc';

export enum ModeledOperation {
    CopyGroup = 'copy-group',
    PlanRules = 'plan-rules',
    PlanSnapshotFields = 'plan-snapshot-fields',
}

export enum PropRouterBucket {
    Account = 'account',
    Bankroll = 'bankroll',
    CopyGroup = 'copy-group',
    Decision = 'decision',
    Edge = 'edge',
    Event = 'event',
    ExternalFirm = 'external-firm',
    Fee = 'fee',
    FirmEngagement = 'firm-engagement',
    FirmStatement = 'firm-statement',
    Payout = 'payout',
    Round = 'round',
    Rulebook = 'rulebook',
    Scenario = 'scenario',
    Snapshot = 'snapshot',
    Violation = 'violation',
}

enum PostgresErrorCode {
    CheckViolation = '23514',
    ForeignKeyViolation = '23503',
    StringTooLong = '22001',
    UniqueViolation = '23505',
}

export interface LiveStartEntry {
    readonly account: SnapshotEntryAccount;
    readonly label: string;
    readonly plan: Plan;
}

interface DatabaseErrorFields {
    readonly code: PostgresErrorCode;
    readonly constraint: null | string;
}

type ModeledAccountUpdate = Extract<
    z.output<typeof accountUpdateSchema>,
    { readonly tracking: AccountTracking.Modeled }
>;

export class PropMutationRejectionError
    extends Error
    implements PropRejectionSource
{
    readonly propRejection: PropRejection;

    constructor(
        readonly reason: PropMutationRejection,
        message: string,
        readonly lifecycleRejection: LifecycleRejection | null = null,
    ) {
        super(message);
        this.name = 'PropMutationRejectionError';
        this.propRejection = {
            lifecycleRejection,
            limit: null,
            quota: null,
            reason,
            record: null,
            recordId: null,
        };
    }
}

const RATE_LIMIT_BUCKET_PREFIX = 'prop-accounts';
const MAX_CAUSE_DEPTH = 5;

const FIRM_STATUS_EXISTS = errorText('propAccounts.database.firmStatusTaken');

const CHECK_CONSTRAINT_MESSAGES: Readonly<Record<string, string>> = {
    prop_payout_approved_after_request_ck: errorText(
        'propAccounts.database.approvedBeforeRequested',
    ),
    prop_payout_paid_after_approval_ck: errorText(
        'propAccounts.database.paidBeforeApproved',
    ),
};

const UNIQUE_CONSTRAINT_MESSAGES: Readonly<Record<string, string>> = {
    prop_account_user_label_active_idx: errorText(
        'propAccounts.database.accountLabelTaken',
    ),
    prop_copy_group_user_name_idx: errorText(
        'propAccounts.database.copyGroupNameTaken',
    ),
    prop_external_firm_user_name_idx: errorText(
        'propAccounts.database.firmNameTaken',
    ),
    prop_firm_engagement_user_external_firm_idx: FIRM_STATUS_EXISTS,
    prop_firm_engagement_user_firm_idx: FIRM_STATUS_EXISTS,
    prop_round_user_label_idx: errorText(
        'propAccounts.database.roundLabelTaken',
    ),
    prop_saved_scenario_user_name_idx: errorText(
        'propAccounts.database.scenarioNameTaken',
    ),
};

export const propProcedure = protectedProcedure.use(async ({ next }) => {
    const result = await next();
    if (!result.ok) {
        const mapped = toPropError(result.error.cause);
        if (mapped !== null) throw mapped;
    }
    return result;
});

export async function assertCopyGroupAcceptsStages(
    repo: PropAccountRepo,
    copyGroupId: string,
    joiningStages: readonly AccountStage[],
    movingAccountId: null | string,
): Promise<void> {
    const group = await repo.loadOwnedCopyGroupOrThrow(copyGroupId);
    const members = await repo.listAccountRefsIn(copyGroupId);
    const memberStages = members
        .filter((member) => member.id !== movingAccountId)
        .map((member) => member.stage);
    const stages = [...memberStages, ...joiningStages];
    if (!hasMixedStages(stages)) return;
    const stageNamesOf = (listed: readonly AccountStage[]) =>
        errorTextList(
            stageCountsOf(listed).map(({ stage }) =>
                errorText(`propAccounts.stage.${stage}`),
            ),
        );
    throw new PropMutationRejectionError(
        PropMutationRejection.MixedStageCopyGroup,
        errorText('propAccounts.account.mixedCopyGroup', {
            group: group.name,
            joining: joiningStages.length,
            joiningStages: stageNamesOf(joiningStages),
            memberStages:
                memberStages.length === 0 ? 'none' : stageNamesOf(memberStages),
            stages: stageNamesOf(stages),
        }),
    );
}

const EXTERNAL_FIRM_NOT_OWNED = errorText('propAccounts.notOwned.firm');

export async function assertExternalFirmOwned(
    repo: PropAccountRepo,
    externalFirmIds: null | ReadonlySet<string> | string,
): Promise<void> {
    if (externalFirmIds === null) return;
    const ids =
        typeof externalFirmIds === 'string'
            ? [externalFirmIds]
            : [...externalFirmIds];
    const [firstId, ...restIds] = ids;
    if (firstId === undefined) return;
    if (restIds.length === 0) {
        await ownedReferenceOrThrow(
            () => repo.loadOwnedExternalFirmOrThrow(firstId),
            EXTERNAL_FIRM_NOT_OWNED,
        );
        return;
    }
    await ownedReferenceOrThrow(
        () => repo.loadOwnedExternalFirmsOrThrow(ids),
        EXTERNAL_FIRM_NOT_OWNED,
    );
}

export function assertLiveStartsDocumented(
    entries: readonly LiveStartEntry[],
): void {
    const implausible = entries.flatMap((entry) => {
        const issues = liveStartEntryIssues(
            entry.plan,
            AccountStage.Live,
            entry.account,
        );
        return issues.length === 0 ? [] : { entry, issues };
    });
    const [first] = implausible;
    if (first === undefined) return;
    const problems = first.issues.map((issue) => issue.message);
    throw new PropMutationRejectionError(
        PropMutationRejection.ImplausibleSnapshot,
        errorText('propAccounts.account.implausibleLiveStart', {
            account: first.entry.label,
            others:
                implausible.length > 1
                    ? String(implausible.length - 1)
                    : 'none',
            problems: errorTextList(problems, ' '),
        }),
    );
}

export function assertModeledForOperation(
    account: { readonly label: string; readonly tracking: AccountTracking },
    operation: ModeledOperation,
): void {
    if (account.tracking === AccountTracking.Modeled) return;
    throw notModeledError(account.label, operation);
}

export function assertStageMatchesAccount(
    account: { readonly label: string; readonly stage: AccountStage },
    stage: AccountStage,
): void {
    if (account.stage === stage) return;
    throw new PropMutationRejectionError(
        PropMutationRejection.StageMismatch,
        errorText('propAccounts.account.stageMismatch', {
            account: account.label,
            decisionStage: stageErrorOf(stage),
            stage: stageErrorOf(account.stage),
        }),
    );
}

export async function impliedPassBound(
    repo: PropAccountRepo,
    account: Pick<OwnedAccount, 'fundedOn' | 'id' | 'purchasedOn' | 'stage'>,
    facts: Pick<PlanLifecycleFacts, 'isInstantFunded'>,
): Promise<null | string> {
    if (impliedEvalPassOn(account, facts, false) === null) return null;
    const hasRecordedPass = await repo.hasEventOfKind(
        account.id,
        AccountEventKind.EvalPassed,
    );
    return impliedEvalPassOn(account, facts, hasRecordedPass)?.on ?? null;
}

export async function ownedReferenceOrThrow<Row>(
    load: () => Promise<Row>,
    message: string,
): Promise<Row> {
    try {
        return await load();
    } catch (error) {
        if (error instanceof PropRecordNotFoundError) {
            throw new PropMutationRejectionError(
                PropMutationRejection.ReferenceNotOwned,
                message,
            );
        }
        throw error;
    }
}

export function propMutationProcedure(bucket: PropRouterBucket) {
    return propRateLimitedProcedure(
        bucket,
        errorText('propAccounts.rateLimit.changes'),
    );
}

export function propRateLimitedProcedure(
    bucket: PropRouterBucket,
    message: string,
) {
    return propProcedure.use(async ({ ctx, next }) => {
        const isAllowed = await isWithinRateLimit({
            bucket: `${RATE_LIMIT_BUCKET_PREFIX}:${bucket}`,
            key: ctx.userId,
            max: PROP_MUTATIONS_PER_WINDOW,
            windowMs: PROP_MUTATION_WINDOW_MS,
        });
        if (!isAllowed) {
            throw new TRPCError({ code: 'TOO_MANY_REQUESTS', message });
        }
        return next();
    });
}

export function resolvedPlanOrThrow(
    key: LedgerOnlyPlanKey | ModeledAccountUpdate | PlanKeyInput,
): Plan {
    if (isLedgerOnlyPlanKey(key)) {
        throw notModeledError(null, ModeledOperation.PlanRules);
    }
    const planKey = 'readIssues' in key ? key : { ...key, readIssues: [] };
    const resolution = resolvePlanKey(planKey);
    switch (resolution.kind) {
        case PlanKeyResolutionKind.Resolved: {
            return resolution.plan;
        }
        case PlanKeyResolutionKind.Unresolved: {
            throw new PropMutationRejectionError(
                PropMutationRejection.UnresolvablePlan,
                unresolvedPlanError(planKey, resolution.reason),
            );
        }
    }
}

export function returnedRowOrThrow<Row>(
    row: Row | undefined,
    record: PropRecord,
): Row {
    if (row === undefined) throw new PropRecordNotFoundError(record);
    return row;
}

export function stageErrorOf(stage: AccountStage): ErrorTextList {
    return errorTextList([errorText(`propAccounts.stage.${stage}`)]);
}

function databaseErrorOf(cause: unknown): DatabaseErrorFields | null {
    let current: unknown = cause;
    for (let depth = 0; depth < MAX_CAUSE_DEPTH; depth++) {
        if (typeof current !== 'object' || current === null) return null;
        const code: unknown = Reflect.get(current, 'code');
        if (isPostgresErrorCode(code)) {
            const constraint: unknown = Reflect.get(current, 'constraint');
            return {
                code,
                constraint: typeof constraint === 'string' ? constraint : null,
            };
        }
        current = Reflect.get(current, 'cause');
    }
    return null;
}

function fromDatabaseError(
    error: DatabaseErrorFields,
    cause: unknown,
): TRPCError {
    switch (error.code) {
        case PostgresErrorCode.CheckViolation: {
            return new TRPCError({
                cause,
                code: 'BAD_REQUEST',
                message:
                    (error.constraint === null
                        ? undefined
                        : CHECK_CONSTRAINT_MESSAGES[error.constraint]) ??
                    errorText('propAccounts.database.valueOutOfRange', {
                        constraint: error.constraint ?? 'unknown',
                    }),
            });
        }
        case PostgresErrorCode.ForeignKeyViolation: {
            return new TRPCError({
                cause,
                code: 'CONFLICT',
                message: errorText('propAccounts.database.reference'),
            });
        }
        case PostgresErrorCode.StringTooLong: {
            return new TRPCError({
                cause,
                code: 'BAD_REQUEST',
                message: errorText('propAccounts.database.textTooLong'),
            });
        }
        case PostgresErrorCode.UniqueViolation: {
            return new TRPCError({
                cause,
                code: 'CONFLICT',
                message:
                    (error.constraint === null
                        ? undefined
                        : UNIQUE_CONSTRAINT_MESSAGES[error.constraint]) ??
                    errorText('propAccounts.database.duplicate'),
            });
        }
    }
}

function fromRejection(error: PropMutationRejectionError): TRPCError {
    switch (error.reason) {
        case PropMutationRejection.DecisionOfOtherAccount:
        case PropMutationRejection.ExclusivityNotConfirmed:
        case PropMutationRejection.FutureDate:
        case PropMutationRejection.ImplausibleSnapshot:
        case PropMutationRejection.LifecycleTransition:
        case PropMutationRejection.MissingSnapshotField:
        case PropMutationRejection.NotModeledForOperation:
        case PropMutationRejection.OutOfOrderEvent:
        case PropMutationRejection.StageNotOfferedByPlan:
        case PropMutationRejection.UnresolvablePlan: {
            return new TRPCError({
                cause: error,
                code: 'BAD_REQUEST',
                message: error.message,
            });
        }
        case PropMutationRejection.DuplicateImportLabel:
        case PropMutationRejection.DuplicateSnapshot:
        case PropMutationRejection.MixedStageCopyGroup:
        case PropMutationRejection.RecordInUse:
        case PropMutationRejection.RoundBudgetExceeded:
        case PropMutationRejection.RoundClosed:
        case PropMutationRejection.StageMismatch:
        case PropMutationRejection.TrackingChange:
        case PropMutationRejection.UpgradeChangesAccount: {
            return new TRPCError({
                cause: error,
                code: 'CONFLICT',
                message: error.message,
            });
        }
        case PropMutationRejection.ReferenceNotOwned: {
            return new TRPCError({
                cause: error,
                code: 'NOT_FOUND',
                message: error.message,
            });
        }
    }
}

function isPostgresErrorCode(value: unknown): value is PostgresErrorCode {
    return (
        typeof value === 'string' &&
        (Object.values(PostgresErrorCode) as string[]).includes(value)
    );
}

function notModeledError(
    label: null | string,
    operation: ModeledOperation,
): PropMutationRejectionError {
    return new PropMutationRejectionError(
        PropMutationRejection.NotModeledForOperation,
        notModeledMessage(label, operation),
    );
}

function notModeledMessage(
    label: null | string,
    operation: ModeledOperation,
): string {
    const subject =
        label === null
            ? { account: '', named: 'no' as const }
            : { account: label, named: 'yes' as const };
    switch (operation) {
        case ModeledOperation.CopyGroup: {
            return errorText(
                'propAccounts.account.ledgerOnlyCopyGroup',
                subject,
            );
        }
        case ModeledOperation.PlanRules: {
            return errorText(
                'propAccounts.account.ledgerOnlyPlanRules',
                subject,
            );
        }
        case ModeledOperation.PlanSnapshotFields: {
            return errorText('propAccounts.account.ledgerOnlySnapshot', {
                ...subject,
                fields: ledgerOnlySnapshotFieldErrors(),
            });
        }
    }
}

function toPropError(cause: unknown): null | TRPCError {
    if (cause instanceof PropRecordNotFoundError) {
        return new TRPCError({
            cause,
            code: 'NOT_FOUND',
            message: cause.message,
        });
    }
    if (cause instanceof PropQuotaExceededError) {
        return new TRPCError({
            cause,
            code: 'TOO_MANY_REQUESTS',
            message: cause.message,
        });
    }
    if (cause instanceof PropListTooLargeError) {
        return new TRPCError({
            cause,
            code: 'BAD_REQUEST',
            message: cause.message,
        });
    }
    if (cause instanceof PropInvalidStoredRecordError) {
        return new TRPCError({
            cause,
            code: 'PRECONDITION_FAILED',
            message: cause.message,
        });
    }
    if (cause instanceof PropMutationRejectionError) {
        return fromRejection(cause);
    }
    const databaseError = databaseErrorOf(cause);
    return databaseError === null
        ? null
        : fromDatabaseError(databaseError, cause);
}
