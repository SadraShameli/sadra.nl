import { z } from 'zod';

import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import {
    findFirm,
    FirmId,
    parseFirmId,
    type Plan,
    type PlanOptIns,
    type TradingFirm,
    withPlanOptIns,
} from '~/lib/prop-calculator';
import { formPositiveWholeNumberSchema } from '~/lib/schemas/formNumber';

import {
    type AccountsMessage,
    accountsMessage,
    accountsPartText,
    type AccountsText,
} from './AccountsMessage';
import { AccountTracking } from './AccountTracking';

export enum AccountReadIssueKind {
    CorruptPersonalRules = 'corrupt-personal-rules',
    UnresolvablePlan = 'unresolvable-plan',
}

export enum PlanKeyResolutionKind {
    LedgerOnly = 'ledger-only',
    Resolved = 'resolved',
    Unresolved = 'unresolved',
}

export enum PlanOptIn {
    FundedReset = 'funded-reset',
    OneTimeEarlyWithdrawal = 'one-time-early-withdrawal',
}

export enum UnresolvedPlanReason {
    AccountSizeMismatch = 'account-size-mismatch',
    CorruptOptIns = 'corrupt-opt-ins',
    OptInNotOffered = 'opt-in-not-offered',
    UnknownFirm = 'unknown-firm',
    UnknownPlanSerial = 'unknown-plan-serial',
}

export const MAX_PLAN_SERIAL_LENGTH = 64;

export type AccountReadIssue =
    | { readonly kind: AccountReadIssueKind.CorruptPersonalRules }
    | {
          readonly kind: AccountReadIssueKind.UnresolvablePlan;
          readonly reason: UnresolvedPlanReason;
      };

export interface LedgerOnlyPlanKey {
    readonly tracking: AccountTracking.LedgerOnly;
}

export type ModeledPlanResolution =
    | { readonly kind: PlanKeyResolutionKind.Resolved; readonly plan: Plan }
    | {
          readonly kind: PlanKeyResolutionKind.Unresolved;
          readonly reason: UnresolvedPlanReason;
      };

export interface PlanKey {
    readonly accountSize: number;
    readonly firmId: FirmId;
    readonly optIns: PlanOptIns;
    readonly planSerial: string;
}

export type PlanKeyResolution =
    ModeledPlanResolution | { readonly kind: PlanKeyResolutionKind.LedgerOnly };

export type StoredFirmId = FirmId | (string & {});

interface OptInRule {
    readonly field: keyof PlanOptIns;
    readonly isOffered: (plan: Plan) => boolean;
}

const OPT_IN_RULES: Readonly<Record<PlanOptIn, OptInRule>> = {
    [PlanOptIn.FundedReset]: {
        field: 'takesFundedReset',
        isOffered: (plan) => plan.fundedReset !== null,
    },
    [PlanOptIn.OneTimeEarlyWithdrawal]: {
        field: 'takesOneTimeEarlyWithdrawal',
        isOffered: (plan) => plan.oneTimeEarlyWithdrawal !== null,
    },
};

export type PlanKeyInput = Omit<PlanKey, 'firmId' | 'optIns'> & {
    readonly firmId: StoredFirmId;
    readonly optIns?: null | Partial<PlanOptIns>;
    readonly readIssues: readonly AccountReadIssue[];
};

type DetailedResolution =
    | { readonly kind: PlanKeyResolutionKind.Resolved; readonly plan: Plan }
    | {
          readonly kind: PlanKeyResolutionKind.Unresolved;
          readonly optIn: null | PlanOptIn;
          readonly reason: UnresolvedPlanReason;
      };

type PlanKeyText = Omit<PlanKeyInput, 'readIssues'>;

export const UNKNOWN_PERSONAL_CUSHION_NOTE = accountsMessage(
    'storedAccount.unknownPersonalCushion',
);

export const planOptInsSchema = z.object({
    takesFundedReset: z.boolean(),
    takesOneTimeEarlyWithdrawal: z.boolean(),
}) satisfies z.ZodType<PlanOptIns>;

export const storedPlanOptInsSchema = planOptInsSchema
    .partial()
    .transform((stored): PlanOptIns => ({
        takesFundedReset: stored.takesFundedReset === true,
        takesOneTimeEarlyWithdrawal:
            stored.takesOneTimeEarlyWithdrawal === true,
    }));

export const planKeyShape = {
    accountSize: formPositiveWholeNumberSchema(),
    firmId: z.enum(FirmId),
    optIns: planOptInsSchema,
    planSerial: z.string().min(1).max(MAX_PLAN_SERIAL_LENGTH),
};

export const planKeySchema = z
    .object(planKeyShape)
    .superRefine((key, context) => {
        refinePlanKey(key, context);
    });

export function describeAccountReadIssue(
    text: AccountsText,
    key: LedgerOnlyPlanKey | PlanKeyText,
    issue: AccountReadIssue,
): string {
    switch (issue.kind) {
        case AccountReadIssueKind.CorruptPersonalRules: {
            return text.t('storedAccount.corruptPersonalRules');
        }
        case AccountReadIssueKind.UnresolvablePlan: {
            return isLedgerOnlyPlanKey(key)
                ? text.t('storedAccount.noPlanToResolve')
                : describeUnresolvedPlan(text, key, issue.reason);
        }
    }
}

export function describePlanOptIn(
    text: AccountsText,
    optIn: PlanOptIn,
): string {
    return text.t(`planOptIn.${optIn}`);
}

export function describeUnresolvedPlan(
    text: AccountsText,
    key: PlanKeyText,
    reason: UnresolvedPlanReason,
): string {
    return accountsPartText(text, unresolvedPlanMessage(key, reason));
}

export function findStoredFirm(firmId: StoredFirmId): TradingFirm | undefined {
    const knownFirmId = parseFirmId(firmId);
    return knownFirmId === undefined ? undefined : findFirm(knownFirmId);
}

export function hasUnreadablePersonalRules(account: {
    readonly readIssues: readonly AccountReadIssue[];
}): boolean {
    return account.readIssues.some(
        (issue) => issue.kind === AccountReadIssueKind.CorruptPersonalRules,
    );
}

export function isLedgerOnlyPlanKey(key: object): key is LedgerOnlyPlanKey {
    return 'tracking' in key && key.tracking === AccountTracking.LedgerOnly;
}

export function offeredPlanOptIns(plan: Plan): readonly PlanOptIn[] {
    return Object.values(PlanOptIn).filter((optIn) =>
        OPT_IN_RULES[optIn].isOffered(plan),
    );
}

export function planOptInField(optIn: PlanOptIn): keyof PlanOptIns {
    return OPT_IN_RULES[optIn].field;
}

export function refinePlanKey(
    key: PlanKey,
    context: z.RefinementCtx,
): null | Plan {
    const resolution = resolveDetailed({ ...key, readIssues: [] });
    if (resolution.kind === PlanKeyResolutionKind.Resolved) {
        return resolution.plan;
    }
    const reasonError = unresolvedPlanError(key, resolution.reason);
    context.addIssue({
        code: 'custom',
        message:
            resolution.optIn === null
                ? reasonError
                : optInNotOfferedError(resolution.optIn, reasonError),
        path: issuePath(resolution.reason, resolution.optIn),
    });
    return null;
}

export function resolvePlanKey(key: PlanKeyInput): ModeledPlanResolution;
export function resolvePlanKey(
    key: LedgerOnlyPlanKey | PlanKeyInput,
): PlanKeyResolution;
export function resolvePlanKey(
    key: LedgerOnlyPlanKey | PlanKeyInput,
): PlanKeyResolution {
    return isLedgerOnlyPlanKey(key)
        ? { kind: PlanKeyResolutionKind.LedgerOnly }
        : resolveModeledPlanKey(key);
}

export function unresolvedPlanError(
    key: PlanKeyText,
    reason: UnresolvedPlanReason,
): string {
    return errorText(
        `propAccounts.unresolvedPlan.${reason}`,
        unresolvedPlanValues(key),
    );
}

export function unresolvedPlanMessage(
    key: PlanKeyText,
    reason: UnresolvedPlanReason,
): AccountsMessage {
    return accountsMessage(
        `unresolvedPlan.${reason}`,
        unresolvedPlanValues(key),
    );
}

function flaggedPlanReason(
    readIssues: readonly AccountReadIssue[],
): null | UnresolvedPlanReason {
    const flagged = readIssues.find(
        (issue) => issue.kind === AccountReadIssueKind.UnresolvablePlan,
    );
    return flagged?.kind === AccountReadIssueKind.UnresolvablePlan
        ? flagged.reason
        : null;
}

function issuePath(
    reason: UnresolvedPlanReason,
    optIn: null | PlanOptIn,
): (number | string)[] {
    switch (reason) {
        case UnresolvedPlanReason.AccountSizeMismatch: {
            return ['accountSize'];
        }
        case UnresolvedPlanReason.CorruptOptIns: {
            return ['optIns'];
        }
        case UnresolvedPlanReason.OptInNotOffered: {
            return optIn === null
                ? ['optIns']
                : ['optIns', OPT_IN_RULES[optIn].field];
        }
        case UnresolvedPlanReason.UnknownFirm: {
            return ['firmId'];
        }
        case UnresolvedPlanReason.UnknownPlanSerial: {
            return ['planSerial'];
        }
    }
}

function optInNotOfferedError(optIn: PlanOptIn, reasonError: string): string {
    const optInName = errorText(`propAccounts.planOptIn.${optIn}`);
    return errorText('propAccounts.planOptInNotOffered', {
        optIn: errorTextList([optInName]),
        problem: errorTextList([reasonError]),
    });
}

function resolveDetailed(key: PlanKeyInput): DetailedResolution {
    const flagged = flaggedPlanReason(key.readIssues);
    if (flagged !== null) return unresolved(flagged);
    const storedOptIns = storedPlanOptInsSchema.safeParse(
        key.optIns === undefined ? {} : key.optIns,
    );
    if (!storedOptIns.success) {
        return unresolved(UnresolvedPlanReason.CorruptOptIns);
    }
    const optIns = storedOptIns.data;
    const firm = findStoredFirm(key.firmId);
    if (firm === undefined) {
        return unresolved(UnresolvedPlanReason.UnknownFirm);
    }
    const plan = firm.findPlanBySerial(key.planSerial);
    if (plan === null) {
        return unresolved(UnresolvedPlanReason.UnknownPlanSerial);
    }
    if (key.accountSize !== plan.id.accountSize) {
        return unresolved(UnresolvedPlanReason.AccountSizeMismatch);
    }
    const unoffered = Object.values(PlanOptIn).find(
        (optIn) =>
            optIns[OPT_IN_RULES[optIn].field] &&
            !OPT_IN_RULES[optIn].isOffered(plan),
    );
    if (unoffered !== undefined) {
        return unresolved(UnresolvedPlanReason.OptInNotOffered, unoffered);
    }
    return {
        kind: PlanKeyResolutionKind.Resolved,
        plan: withPlanOptIns(plan, optIns),
    };
}

function resolveModeledPlanKey(key: PlanKeyInput): ModeledPlanResolution {
    const resolution = resolveDetailed(key);
    return resolution.kind === PlanKeyResolutionKind.Resolved
        ? resolution
        : { kind: resolution.kind, reason: resolution.reason };
}

function unresolved(
    reason: UnresolvedPlanReason,
    optIn: null | PlanOptIn = null,
): DetailedResolution {
    return { kind: PlanKeyResolutionKind.Unresolved, optIn, reason };
}

function unresolvedPlanValues(key: PlanKeyText) {
    return {
        accountSize: String(key.accountSize),
        firm: findStoredFirm(key.firmId)?.displayName ?? key.firmId,
        plan: key.planSerial,
    };
}
