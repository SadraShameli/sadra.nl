import {
    accountsMessage,
    PlanKeyResolutionKind,
} from '~/lib/prop-accounts/core';

import { type AccountAlert } from './AccountAlert';
import { isModeledMonitored, type MonitoredAccount } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class PlanRulesChangedRule extends AccountAlertRule {
    readonly kind = AlertKind.PlanRulesChanged;

    protected evaluateAccount(
        monitored: MonitoredAccount,
    ): AccountAlert | null {
        return !isModeledMonitored(monitored) ||
            monitored.plan.kind !== PlanKeyResolutionKind.Resolved ||
            monitored.account.readIssues.length > 0 ||
            monitored.account.planRulesChanged !== true
            ? null
            : this.alertFor(
                  monitored,
                  AlertSeverity.Warning,
                  accountsMessage('alerts.planRulesChanged', {
                      account: monitored.account.label,
                  }),
              );
    }
}
