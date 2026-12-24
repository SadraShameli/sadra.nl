import {
    accountsMessage,
    dailyCapacityUnitsOf,
    isActiveAccountRow,
} from '~/lib/prop-accounts/core';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import { type AlertContext } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class CapacityExceededRule extends AlertRule {
    readonly kind = AlertKind.CapacityExceeded;

    evaluate(context: AlertContext): readonly AccountAlert[] {
        const capacity = context.rulebook.bankroll.dailyAccountCapacity;
        if (capacity === null) return [];
        const active = context.accounts.filter((monitored) =>
            isActiveAccountRow(monitored.account),
        );
        const units = dailyCapacityUnitsOf(
            active.map((monitored) => monitored.account),
        );
        if (units <= capacity) return [];
        return [
            {
                disclosures: [],
                kind: this.kind,
                message: accountsMessage('alerts.capacityExceeded', {
                    active: active.length,
                    capacity,
                    units,
                }),
                severity: AlertSeverity.Warning,
                subject: {
                    accountIds: active.map((monitored) => monitored.account.id),
                    kind: AlertSubjectKind.Portfolio,
                },
            },
        ];
    }
}
