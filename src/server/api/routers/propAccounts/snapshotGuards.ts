import { and, eq, inArray } from 'drizzle-orm';
import 'server-only';

import { errorText, errorTextList } from '~/lib/i18n/ErrorText';
import {
    type AccountStage,
    checkSnapshotEntry,
    type MissingSnapshotField,
    missingSnapshotFields,
    type SnapshotEntryAccount,
    snapshotEntryIssueMessage,
    type SnapshotEntryValues,
    SnapshotField,
    snapshotFieldRules,
} from '~/lib/prop-accounts';
import {
    type OwnedAccount,
    PROP_QUOTA_LIMITS,
    type PropDatabase,
} from '~/lib/prop-accounts/server';
import { type Plan } from '~/lib/prop-calculator';
import { type SnapshotPlausibilityIssue } from '~/lib/prop-calculator/advisor';
import {
    PropMutationRejection,
    PropQuota,
} from '~/lib/schemas/propAccountOutputs';
import { propAccountSnapshot } from '~/server/db/schemas/prop';

import { PropMutationRejectionError, stageErrorOf } from './mutationGuard';

export enum SnapshotRemedy {
    None = 'none',
    Upgrade = 'upgrade',
}

export interface StagedSnapshot {
    readonly account: Pick<OwnedAccount, 'label'> & SnapshotEntryAccount;
    readonly plan: Plan;
    readonly snapshot: StagedSnapshotEntry;
    readonly stage: AccountStage;
}

export interface StagedSnapshotEntry extends SnapshotEntryValues {
    readonly accountId: string;
    readonly asOf: string;
}

const EITHER_FIELD_ORDER: readonly SnapshotField[] = [
    SnapshotField.DashboardFloor,
    SnapshotField.HighestIntradayBalance,
];

interface ImplausibleEntry {
    readonly issues: readonly SnapshotPlausibilityIssue[];
    readonly staged: StagedSnapshot;
}

interface SnapshotGap {
    readonly missing: readonly string[];
    readonly staged: StagedSnapshot;
}

export async function assertNotStored(
    database: PropDatabase,
    userId: string,
    input: readonly StagedSnapshotEntry[],
    accounts: ReadonlyMap<string, Pick<OwnedAccount, 'label'>>,
): Promise<void> {
    const accountIds = [
        ...new Set(input.map((snapshot) => snapshot.accountId)),
    ];
    const dates = [...new Set(input.map((snapshot) => snapshot.asOf))];
    const stored = await database
        .select({
            accountId: propAccountSnapshot.accountId,
            asOf: propAccountSnapshot.asOf,
        })
        .from(propAccountSnapshot)
        .where(
            and(
                eq(propAccountSnapshot.userId, userId),
                inArray(propAccountSnapshot.accountId, accountIds),
                inArray(propAccountSnapshot.asOf, dates),
            ),
        )
        .limit(PROP_QUOTA_LIMITS[PropQuota.Snapshots]);
    const storedKeys = new Set(
        stored.map((row) => snapshotKey(row.accountId, row.asOf)),
    );
    const duplicate = input.find((snapshot) =>
        storedKeys.has(snapshotKey(snapshot.accountId, snapshot.asOf)),
    );
    if (duplicate === undefined) return;
    throw new PropMutationRejectionError(
        PropMutationRejection.DuplicateSnapshot,
        errorText('propAccounts.snapshot.alreadyStored', {
            account: accountLabelOf(accounts, duplicate.accountId),
            asOf: duplicate.asOf,
        }),
    );
}

export function assertPlausible(
    staged: readonly StagedSnapshot[],
    remedy: SnapshotRemedy,
): void {
    const implausible = staged.flatMap((entry): ImplausibleEntry[] => {
        const { blocking } = checkSnapshotEntry(
            entry.plan,
            entry.stage,
            entry.account,
            entry.snapshot,
        );
        return blocking.length === 0
            ? []
            : [{ issues: blocking, staged: entry }];
    });
    const [first] = implausible;
    if (first === undefined) return;
    const { account, snapshot, stage } = first.staged;
    const problems = first.issues.map((issue) =>
        snapshotEntryIssueMessage(issue),
    );
    throw new PropMutationRejectionError(
        PropMutationRejection.ImplausibleSnapshot,
        errorText('propAccounts.snapshot.implausible', {
            account: account.label,
            asOf: snapshot.asOf,
            others: othersOf(implausible),
            problems: errorTextList(problems, ' '),
            remedy,
            stage: stageErrorOf(stage),
        }),
    );
}

export function assertRequiredFields(
    staged: readonly StagedSnapshot[],
    remedy: SnapshotRemedy,
): void {
    const gaps = staged.flatMap((entry): SnapshotGap[] => {
        const missing = missingFieldErrors(
            missingSnapshotFields(
                snapshotFieldRules(entry.plan, entry.stage),
                (field) => entry.snapshot[field] !== null,
            ),
        );
        return missing.length > 0 ? [{ missing, staged: entry }] : [];
    });
    const [first] = gaps;
    if (first === undefined) return;
    const { account, snapshot, stage } = first.staged;
    throw new PropMutationRejectionError(
        PropMutationRejection.MissingSnapshotField,
        errorText('propAccounts.snapshot.missingFields', {
            account: account.label,
            asOf: snapshot.asOf,
            fields: errorTextList(first.missing, '; '),
            others: othersOf(gaps),
            remedy,
            stage: stageErrorOf(stage),
        }),
    );
}

function accountLabelOf(
    accounts: ReadonlyMap<string, Pick<OwnedAccount, 'label'>>,
    accountId: string,
): string {
    return accounts.get(accountId)?.label ?? accountId;
}

function eitherFieldErrorOf(
    field: SnapshotField,
    other: SnapshotField,
): string {
    const [first, second] = [field, other].toSorted(
        (a, b) => EITHER_FIELD_ORDER.indexOf(a) - EITHER_FIELD_ORDER.indexOf(b),
    );
    return errorText('propAccounts.snapshot.fieldEither', {
        first: errorTextList([fieldErrorOf(first ?? field)]),
        second: errorTextList([fieldErrorOf(second ?? other)]),
    });
}

function fieldErrorOf(field: SnapshotField): string {
    return errorText(`propAccounts.snapshotField.${field}`);
}

function missingFieldErrors(
    missing: readonly MissingSnapshotField[],
): string[] {
    return [
        ...new Set(
            missing.map(({ alternative, field }) =>
                alternative === null
                    ? fieldErrorOf(field)
                    : eitherFieldErrorOf(field, alternative),
            ),
        ),
    ];
}

function othersOf(entries: readonly unknown[]): string {
    return entries.length > 1 ? String(entries.length - 1) : 'none';
}

function snapshotKey(accountId: string, asOf: string): string {
    return `${accountId} ${asOf}`;
}
