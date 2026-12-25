import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import { type AccountListAccount } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/accountListFilters';
import {
    AccountStage,
    AccountStatus,
    AccountTracking,
    exclusivityAccountsOf,
    exclusivityFirmIdOf,
    exclusivityPlanOf,
    type ExclusivitySibling,
    isConfirmedPolicySource,
    isExclusivitySiblingReadable,
    type LiveExclusivityAction,
    liveExclusivityEffectsOf,
    suspendedAccountIdsOf,
    trackedAccountOf,
    type TrackedAccountRow,
} from '~/lib/prop-accounts';
import { findFirm } from '~/lib/prop-calculator';

export interface LiveExclusivityPreview {
    readonly confirmedAccountIds: readonly string[];
    readonly effects: readonly LiveExclusivityPreviewEffect[];
    readonly lines: readonly string[];
    readonly title: string;
}

export type LivePreviewAccount = Pick<
    AccountListAccount,
    | 'accountSize'
    | 'archivedAt'
    | 'externalFirmId'
    | 'firmId'
    | 'id'
    | 'label'
    | 'optIns'
    | 'planLabel'
    | 'planSerial'
    | 'readIssues'
    | 'stage'
    | 'status'
    | 'tracking'
>;

interface LiveExclusivityPreviewEffect {
    readonly accountId: string;
    readonly action: LiveExclusivityAction;
    readonly label: string;
}

type PreviewRow = TrackedAccountRow<LivePreviewAccount>;

export function liveExclusivityPreviewOf(
    { t }: AccountDetailText,
    accounts: readonly LivePreviewAccount[],
    movedLiveAccountId: string,
): LiveExclusivityPreview | null {
    const rows = accounts.map((account) => trackedAccountOf(account));
    const moved = rows.find((row) => row.id === movedLiveAccountId);
    if (moved === undefined) return null;
    const movedPlan = exclusivityPlanOf(moved);
    const firm = movedPlan === null ? undefined : findFirm(movedPlan.id.firm);
    if (movedPlan === null || firm === undefined) return null;
    const policy = firm.accountPolicy.liveExclusivityFor(movedPlan);
    if (!isConfirmedPolicySource(policy.source)) return null;

    const siblings: ExclusivitySibling[] = [];
    let unreadable = 0;
    for (const row of rows) {
        if (row.id === moved.id || row.archivedAt !== null) continue;
        if (isExclusivitySiblingReadable(row)) {
            siblings.push(siblingOf(row));
        } else if (
            row.tracking === AccountTracking.Modeled &&
            row.firmId === moved.firmId
        ) {
            unreadable += 1;
        }
    }
    const outcome = liveExclusivityEffectsOf(
        exclusivityAccountsOf(
            {
                id: moved.id,
                plan: movedPlan,
                stage: AccountStage.Live,
                status: AccountStatus.Active,
            },
            siblings,
        ),
        moved.id,
    );
    const labels = new Map(rows.map((row) => [row.id, row.label]));
    const effects = outcome.effects.map((effect) => ({
        accountId: effect.accountId,
        action: effect.action,
        label: labels.get(effect.accountId) ?? effect.accountId,
    }));
    const lines = [
        ...effects.map((effect) =>
            t(`liveMove.exclusivity.${effect.action}`, {
                account: effect.label,
            }),
        ),
        ...(outcome.householdDisclosed
            ? [t('liveMove.exclusivity.household')]
            : []),
        ...(unreadable > 0
            ? [t('liveMove.exclusivity.unreadable', { count: unreadable })]
            : []),
    ];
    if (lines.length === 0) return null;
    return {
        confirmedAccountIds: suspendedAccountIdsOf(outcome),
        effects,
        lines,
        title:
            effects.length === 0
                ? t('liveMove.exclusivity.titleRules', { account: moved.label })
                : t('liveMove.exclusivity.titleChanges', {
                      account: moved.label,
                      count: effects.length,
                  }),
    };
}

function siblingOf(row: PreviewRow): ExclusivitySibling {
    return {
        firmId: exclusivityFirmIdOf(row),
        id: row.id,
        isArchived: false,
        plan: exclusivityPlanOf(row),
        stage: row.stage,
        status: row.status,
    };
}
