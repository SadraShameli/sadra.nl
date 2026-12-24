import { errorText, errorTextList } from '~/lib/i18n/ErrorText';

import { type AccountsText } from './AccountsMessage';
import {
    type ExternalFirmName,
    type FirmColumns,
    type FirmKey,
    FirmKeyKind,
    firmKeyLabel,
    firmKeyName,
    firmKeyOf,
    modeledFirmName,
} from './FirmKey';
import { type StoredFirmId } from './PlanKey';

export enum UpgradeChangeKind {
    Firm = 'firm',
    Size = 'size',
}

export type UpgradeChange =
    | {
          readonly from: FirmKey;
          readonly kind: UpgradeChangeKind.Firm;
          readonly to: StoredFirmId;
      }
    | {
          readonly from: number;
          readonly kind: UpgradeChangeKind.Size;
          readonly to: number;
      };

export type UpgradeSource = FirmColumns & { readonly accountSize: number };

export interface UpgradeTarget {
    readonly accountSize: number;
    readonly firmId: StoredFirmId;
}

export function upgradeChangeError(
    change: UpgradeChange,
    externalFirms: readonly ExternalFirmName[],
): string {
    switch (change.kind) {
        case UpgradeChangeKind.Firm: {
            return errorText('propAccounts.upgradeChange.firm', {
                from:
                    firmKeyName(change.from, externalFirms) ??
                    errorTextList([errorText('propAccounts.unlistedFirm')]),
                to: modeledFirmName(change.to),
            });
        }
        case UpgradeChangeKind.Size: {
            return errorText('propAccounts.upgradeChange.size', {
                from: change.from,
                to: change.to,
            });
        }
    }
}

export function upgradeChanges(
    stored: UpgradeSource,
    target: UpgradeTarget,
): readonly UpgradeChange[] {
    const storedFirm = firmKeyOf(stored);
    return [
        ...(stored.accountSize === target.accountSize
            ? []
            : [
                  {
                      from: stored.accountSize,
                      kind: UpgradeChangeKind.Size,
                      to: target.accountSize,
                  } as const,
              ]),
        ...(isSameFirm(storedFirm, target.firmId)
            ? []
            : [
                  {
                      from: storedFirm,
                      kind: UpgradeChangeKind.Firm,
                      to: target.firmId,
                  } as const,
              ]),
    ];
}

export function upgradeChangeText(
    text: AccountsText,
    change: UpgradeChange,
    externalFirms: readonly ExternalFirmName[],
): string {
    switch (change.kind) {
        case UpgradeChangeKind.Firm: {
            return text.t('upgradeChange.firm', {
                from: firmKeyLabel(text, change.from, externalFirms),
                to: modeledFirmName(change.to),
            });
        }
        case UpgradeChangeKind.Size: {
            return text.t('upgradeChange.size', {
                from: change.from,
                to: change.to,
            });
        }
    }
}

function isSameFirm(stored: FirmKey, target: StoredFirmId): boolean {
    switch (stored.kind) {
        case FirmKeyKind.External: {
            return false;
        }
        case FirmKeyKind.Modeled: {
            return stored.firmId === target;
        }
    }
}
