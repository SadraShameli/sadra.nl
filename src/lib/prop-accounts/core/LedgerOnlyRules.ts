import type { SnapshotField } from '~/lib/prop-accounts/snapshots';

import {
    errorText,
    type ErrorTextList,
    errorTextList,
} from '~/lib/i18n/ErrorText';

import {
    describeLifecycleRejection,
    LifecycleRejection,
    lifecycleRejectionError,
    type PlanLifecycleFacts,
} from './AccountLifecycle';
import { type AccountsText } from './AccountsMessage';
import { type AccountStage } from './AccountStage';

export const LEDGER_ONLY_SNAPSHOT_FIELDS = [
    'asOf',
    'balanceCents',
    'dashboardFloorCents',
    'payoutsTaken',
    'cumulativePayoutCents',
] as const satisfies readonly `${SnapshotField}`[];

export type LedgerOnlySnapshotField =
    (typeof LEDGER_ONLY_SNAPSHOT_FIELDS)[number];

export const LEDGER_ONLY_LIFECYCLE_FACTS: PlanLifecycleFacts = {
    fundedReset: null,
    isInstantFunded: false,
};

const LEDGER_ONLY_SNAPSHOT_FIELD_SET: ReadonlySet<string> = new Set(
    LEDGER_ONLY_SNAPSHOT_FIELDS,
);

export function describeLedgerOnlyLifecycleRejection(
    text: AccountsText,
    rejection: LifecycleRejection,
    stage: AccountStage | null,
): string {
    return rejection === LifecycleRejection.FundedResetNotOffered
        ? text.t('lifecycle.ledgerOnlyFundedReset')
        : describeLifecycleRejection(text, rejection, {
              facts: LEDGER_ONLY_LIFECYCLE_FACTS,
              stage,
          });
}

export function isLedgerOnlySnapshotField(field: string): boolean {
    return LEDGER_ONLY_SNAPSHOT_FIELD_SET.has(field);
}

export function ledgerOnlyLifecycleRejectionError(
    rejection: LifecycleRejection,
    stage: AccountStage | null,
): string {
    return rejection === LifecycleRejection.FundedResetNotOffered
        ? errorText('propAccounts.lifecycle.ledgerOnlyFundedReset')
        : lifecycleRejectionError(rejection, {
              facts: LEDGER_ONLY_LIFECYCLE_FACTS,
              stage,
          });
}

export function ledgerOnlySnapshotFieldErrors(): ErrorTextList {
    return errorTextList(
        LEDGER_ONLY_SNAPSHOT_FIELDS.map((field) =>
            errorText(`propAccounts.ledgerOnlyField.${field}`),
        ),
    );
}

export function ledgerOnlySnapshotFieldName(
    text: AccountsText,
    field: LedgerOnlySnapshotField,
): string {
    return text.t(`ledgerOnlyField.${field}`);
}

export function ledgerOnlySnapshotFieldNames(text: AccountsText): string {
    return text.format.conjunctionList(
        LEDGER_ONLY_SNAPSHOT_FIELDS.map((field) =>
            ledgerOnlySnapshotFieldName(text, field),
        ),
    );
}
