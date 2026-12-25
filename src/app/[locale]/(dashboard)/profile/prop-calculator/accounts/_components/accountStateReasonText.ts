import type { PropAccountRow } from '~/server/db/schemas/prop';

import {
    type AccountExposureUnavailableReason,
    AccountStateUnavailableKind,
    type AccountStateUnavailableReason,
    describeUnresolvedPlan,
    ExposureUnavailableKind,
} from '~/lib/prop-accounts';
import { type AccountsText } from '~/lib/prop-accounts/core';

export type AccountStateReasonAccount = Pick<
    PropAccountRow,
    'accountSize' | 'firmId' | 'planSerial'
>;

export function accountStateUnavailableText(
    accountsText: AccountsText,
    account: AccountStateReasonAccount | undefined,
    reason: AccountStateUnavailableReason,
): string {
    switch (reason.kind) {
        case AccountStateUnavailableKind.AccountRestarted: {
            return accountsText.t('accountState.accountRestarted');
        }
        case AccountStateUnavailableKind.FirmCountUnknown: {
            return accountsText.t(
                `accountState.firmCountUnknown.${reason.reason}`,
            );
        }
        case AccountStateUnavailableKind.ImplausibleSnapshot: {
            return reason.issues
                .map((issue) =>
                    accountsText.writeError(issue.message).replace(/\.+$/u, ''),
                )
                .join('; ');
        }
        case AccountStateUnavailableKind.LedgerOnly: {
            return accountsText.t('accountState.ledgerOnly');
        }
        case AccountStateUnavailableKind.NoSnapshot: {
            return accountsText.t('accountState.noSnapshot');
        }
        case AccountStateUnavailableKind.ReconstructionError: {
            return accountsText.t(
                `accountState.reconstruction.${reason.reason}`,
            );
        }
        case AccountStateUnavailableKind.UnreadablePersonalRules: {
            return accountsText.t('accountState.unreadablePersonalRules');
        }
        case AccountStateUnavailableKind.UnresolvedPlan: {
            return account === undefined
                ? accountsText.t('accountState.unresolvedPlan')
                : describeUnresolvedPlan(
                      accountsText,
                      {
                          accountSize: account.accountSize,
                          firmId: account.firmId ?? 'unknown',
                          planSerial: account.planSerial ?? 'unknown',
                      },
                      reason.reason,
                  );
        }
    }
}

export function exposureUnavailableText(
    accountsText: AccountsText,
    account: AccountStateReasonAccount | undefined,
    reason: AccountExposureUnavailableReason,
): string {
    switch (reason.kind) {
        case ExposureUnavailableKind.LiveNotModeled: {
            return accountsText.t('accountState.exposureLiveNotModeled');
        }
        case ExposureUnavailableKind.Reconstruction: {
            return accountStateUnavailableText(
                accountsText,
                account,
                reason.reason,
            );
        }
    }
}

export function missingCushionReason(
    { t }: AccountsText,
    pendingPayouts: number | undefined,
): string {
    return t(
        (pendingPayouts ?? 0) > 0
            ? 'accountState.noCushionAfterPayout'
            : 'accountState.noDashboardFloor',
    );
}
