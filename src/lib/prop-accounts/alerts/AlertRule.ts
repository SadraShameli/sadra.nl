import { accountsMessage, IsoDateError } from '~/lib/prop-accounts/core';

import {
    type AccountAlert,
    type AlertDisclosure,
    AlertSubjectKind,
} from './AccountAlert';
import { type AlertContext, type MonitoredAccount } from './AlertContext';
import { type AlertKind } from './AlertKind';
import { type AlertMessage } from './AlertMessage';
import { AlertSeverity } from './AlertSeverity';

export abstract class AlertRule {
    abstract readonly kind: AlertKind;

    abstract evaluate(context: AlertContext): readonly AccountAlert[];
}

export abstract class AccountAlertRule extends AlertRule {
    private guardedEvaluate(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        try {
            return this.evaluateAccount(monitored, context);
        } catch (error) {
            const alert = accountsMessage(`alertKind.${this.kind}`);
            return this.alertFor(
                monitored,
                AlertSeverity.Warning,
                error instanceof IsoDateError
                    ? accountsMessage('alerts.uncheckedData', {
                          alert,
                          error: error.message,
                      })
                    : accountsMessage('alerts.uncheckedBug', {
                          alert,
                          error: String(error),
                      }),
            );
        }
    }

    evaluate(context: AlertContext): readonly AccountAlert[] {
        return context.accounts.flatMap((monitored) => {
            if (!this.checksAccount(monitored)) return [];
            const alert = this.guardedEvaluate(monitored, context);
            return alert === null ? [] : [alert];
        });
    }

    protected checksAccount(monitored: MonitoredAccount): boolean {
        return monitored.invalidDates.length === 0;
    }

    protected alertFor(
        monitored: MonitoredAccount,
        severity: AlertSeverity,
        message: AlertMessage,
        disclosures: readonly AlertDisclosure[] = [],
    ): AccountAlert {
        return {
            disclosures,
            kind: this.kind,
            message,
            severity,
            subject: {
                accountId: monitored.account.id,
                kind: AlertSubjectKind.Account,
                label: monitored.account.label,
            },
        };
    }

    protected abstract evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null;
}
