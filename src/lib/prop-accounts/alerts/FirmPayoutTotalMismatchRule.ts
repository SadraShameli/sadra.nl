import {
    accountsMessage,
    centsPart,
    datePart,
    firmKeyId,
    FirmKeyKind,
    firmKeyOf,
    joinedParts,
    modeledFirmName,
} from '~/lib/prop-accounts/core';
import { firmColumnsOf } from '~/lib/prop-accounts/metrics';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import { type AlertContext, isActive } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class FirmPayoutTotalMismatchRule extends AlertRule {
    readonly kind = AlertKind.FirmPayoutTotalMismatch;

    evaluate(context: AlertContext): readonly AccountAlert[] {
        return context.firmReconciliation.flatMap((entry) => {
            const isOutOfTolerance = !entry.withinTolerance;
            if (!isOutOfTolerance && !entry.decreasedFromPrevious) return [];
            const targetKey = firmKeyId(entry.firmKey);
            const accountIds = context.accounts
                .filter(
                    (monitored) =>
                        isActive(monitored) &&
                        firmKeyId(
                            firmKeyOf(firmColumnsOf(monitored.account)),
                        ) === targetKey,
                )
                .map((monitored) => monitored.account.id);
            const reportedValues = {
                asOf: datePart(entry.asOf),
                firm:
                    entry.firmKey.kind === FirmKeyKind.Modeled
                        ? modeledFirmName(entry.firmKey.firmId)
                        : 'none',
                reported: centsPart(entry.reportedPayoutCents),
            };
            const statement = isOutOfTolerance
                ? accountsMessage('alerts.firmPayoutTotal.mismatch', {
                      ...reportedValues,
                      grossOnly:
                          entry.grossOnlyCount > 0
                              ? entry.grossOnlyCount
                              : 'none',
                      ledger: centsPart(entry.ledgerPaidCents),
                  })
                : accountsMessage(
                      'alerts.firmPayoutTotal.reported',
                      reportedValues,
                  );
            return {
                disclosures: [],
                kind: this.kind,
                message: joinedParts(
                    [
                        statement,
                        ...(entry.decreasedFromPrevious
                            ? [
                                  accountsMessage(
                                      'alerts.firmPayoutTotal.decreased',
                                  ),
                              ]
                            : []),
                    ],
                    '; ',
                ),
                severity: AlertSeverity.Warning,
                subject: {
                    accountIds,
                    kind: AlertSubjectKind.Portfolio,
                },
            };
        });
    }
}
