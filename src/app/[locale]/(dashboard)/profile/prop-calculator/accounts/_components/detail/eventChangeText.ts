import { z } from 'zod';

import { type AccountDetailText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/AccountDetailText';
import {
    type AccountEventChange,
    AccountEventKind,
    AccountStage,
    accountStageLabel,
    type AccountsText,
} from '~/lib/prop-accounts';

enum ChangedField {
    AccountSize = 'accountSize',
    ArchivedAt = 'archivedAt',
    CopyGroup = 'copyGroupId',
    DashboardConvention = 'dashboardConvention',
    ExternalAlias = 'externalAlias',
    ExternalFirm = 'externalFirmId',
    Firm = 'firmId',
    FirstFundedTradeOn = 'firstFundedTradeOn',
    FundedOn = 'fundedOn',
    Label = 'label',
    LiveStartBalance = 'liveStartBalanceCents',
    Notes = 'notes',
    OptIns = 'optIns',
    PersonalRules = 'personalRules',
    PlanLabel = 'planLabel',
    PlanSerial = 'planSerial',
    PurchasedOn = 'purchasedOn',
    ReplacesAccount = 'replacesAccountId',
    Round = 'roundId',
    SnapshotBalance = 'snapshot.balanceCents',
    SnapshotDate = 'snapshot.asOf',
    Stage = 'stage',
    Status = 'status',
    Tags = 'tags',
    Tracking = 'tracking',
}

const CHANGED_FIELD_KEYS = {
    [ChangedField.AccountSize]: 'accountSize',
    [ChangedField.CopyGroup]: 'copyGroup',
    [ChangedField.DashboardConvention]: 'dashboard',
    [ChangedField.ExternalAlias]: 'firmNumber',
    [ChangedField.ExternalFirm]: 'firm',
    [ChangedField.Firm]: 'firm',
    [ChangedField.FirstFundedTradeOn]: 'firstFundedTrade',
    [ChangedField.FundedOn]: 'fundedDate',
    [ChangedField.Label]: 'name',
    [ChangedField.LiveStartBalance]: 'liveStartBalance',
    [ChangedField.Notes]: 'notes',
    [ChangedField.OptIns]: 'extraOptions',
    [ChangedField.PersonalRules]: 'ownRules',
    [ChangedField.PlanLabel]: 'plan',
    [ChangedField.PlanSerial]: 'plan',
    [ChangedField.PurchasedOn]: 'purchaseDate',
    [ChangedField.ReplacesAccount]: 'replacedAccount',
    [ChangedField.Round]: 'round',
    [ChangedField.SnapshotBalance]: 'balance',
    [ChangedField.SnapshotDate]: 'balance',
    [ChangedField.Stage]: 'stage',
    [ChangedField.Status]: 'status',
    [ChangedField.Tags]: 'tags',
    [ChangedField.Tracking]: 'tracking',
} as const satisfies Record<
    Exclude<ChangedField, ChangedField.ArchivedAt>,
    string
>;

interface AccountEventEntry {
    readonly detail: { readonly changes: readonly AccountEventChange[] };
    readonly kind: AccountEventKind;
}

const SNAPSHOT_FIELD_PREFIX = 'snapshot.';

const changedFieldSchema = z.enum(ChangedField);
const stageSchema = z.enum(AccountStage);

export function eventChangeTexts(
    text: AccountDetailText,
    accountsText: AccountsText,
    { detail, kind }: AccountEventEntry,
): readonly string[] {
    return [
        ...new Set(
            detail.changes
                .filter(
                    ({ field }) =>
                        changedFieldSchema.safeParse(field).data !==
                            ChangedField.Status ||
                        kind === AccountEventKind.Edited,
                )
                .map((change) => eventChangeText(text, accountsText, change)),
        ),
    ];
}

function eventChangeText(
    { format, t }: AccountDetailText,
    accountsText: AccountsText,
    { field, from, to }: AccountEventChange,
): string {
    if (to !== null && field.startsWith(SNAPSHOT_FIELD_PREFIX)) {
        return t('ledgerRecords.events.changed.balanceCorrected');
    }
    const known = changedFieldSchema.safeParse(field);
    if (!known.success) return t('ledgerRecords.events.changed.other');
    if (known.data === ChangedField.ArchivedAt) {
        return typeof to === 'string'
            ? t('ledgerRecords.events.changedToArchived', {
                  date: format.date(new Date(to)),
              })
            : t('ledgerRecords.events.changedToRestored');
    }
    if (known.data === ChangedField.Stage) {
        const stageFrom = stageSchema.safeParse(from);
        const stageTo = stageSchema.safeParse(to);
        if (stageFrom.success && stageTo.success) {
            return t('ledgerRecords.events.changedStage', {
                from: accountStageLabel(accountsText, stageFrom.data),
                to: accountStageLabel(accountsText, stageTo.data),
            });
        }
    }
    return t(`ledgerRecords.events.changed.${CHANGED_FIELD_KEYS[known.data]}`);
}
