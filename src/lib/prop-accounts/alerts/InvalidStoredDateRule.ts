import {
    accountsMessage,
    joinedParts,
    MAX_ACCOUNT_DATE_YEAR,
    MIN_ACCOUNT_DATE_YEAR,
} from '~/lib/prop-accounts/core';

import { type AccountAlert } from './AccountAlert';
import { type MonitoredAccount } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class InvalidStoredDateRule extends AccountAlertRule {
    readonly kind = AlertKind.InvalidStoredDate;

    protected checksAccount(monitored: MonitoredAccount): boolean {
        return monitored.invalidDates.length > 0;
    }

    protected evaluateAccount(monitored: MonitoredAccount): AccountAlert {
        const dates = monitored.invalidDates.map(({ field, value }) =>
            accountsMessage(`alerts.invalidStoredDate.field.${field}`, {
                value,
            }),
        );
        return this.alertFor(
            monitored,
            AlertSeverity.Warning,
            accountsMessage('alerts.invalidStoredDate.message', {
                dates: joinedParts(dates, ', '),
                firstYear: MIN_ACCOUNT_DATE_YEAR,
                lastYear: MAX_ACCOUNT_DATE_YEAR,
            }),
        );
    }
}
