import {
    accountsMessage,
    PlanKeyResolutionKind,
    unresolvedPlanMessage,
} from '~/lib/prop-accounts/core';

import { type AccountAlert } from './AccountAlert';
import { isModeledMonitored, type MonitoredAccount } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class UnresolvablePlanRule extends AccountAlertRule {
    readonly kind = AlertKind.UnresolvablePlan;

    protected evaluateAccount(
        monitored: MonitoredAccount,
    ): AccountAlert | null {
        const resolution = monitored.plan;
        return isModeledMonitored(monitored) &&
            resolution.kind === PlanKeyResolutionKind.Unresolved
            ? this.alertFor(
                  monitored,
                  AlertSeverity.Warning,
                  accountsMessage('alerts.unresolvablePlan', {
                      problem: unresolvedPlanMessage(
                          monitored.planKey,
                          resolution.reason,
                      ),
                  }),
              )
            : null;
    }
}
