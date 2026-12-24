import {
    accountsMessage,
    CentsDisplay,
    centsPart,
    datePart,
    isWithinPayoutTolerance,
} from '~/lib/prop-accounts/core';

import { type AccountAlert } from './AccountAlert';
import {
    grossDisclosureOf,
    type MonitoredAccount,
    paidLedgerTotal,
    paidPayoutsThrough,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class PayoutDollarMismatchRule extends AccountAlertRule {
    readonly kind = AlertKind.PayoutDollarMismatch;

    protected evaluateAccount(
        monitored: MonitoredAccount,
    ): AccountAlert | null {
        const snapshot = monitored.latestSnapshot;
        if (snapshot?.cumulativePayoutCents == null) return null;
        const ledger = paidLedgerTotal(
            paidPayoutsThrough(monitored, snapshot.asOf),
        );
        return isWithinPayoutTolerance(
            snapshot.cumulativePayoutCents - ledger.cents,
        )
            ? null
            : this.alertFor(
                  monitored,
                  AlertSeverity.Warning,
                  accountsMessage('alerts.payoutDollarMismatch', {
                      asOf: datePart(snapshot.asOf),
                      grossCounted: ledger.grossCounted,
                      ledger: centsPart(ledger.cents, CentsDisplay.Always),
                      received: centsPart(
                          snapshot.cumulativePayoutCents,
                          CentsDisplay.Always,
                      ),
                  }),
                  grossDisclosureOf(ledger.grossCounted),
              );
    }
}
