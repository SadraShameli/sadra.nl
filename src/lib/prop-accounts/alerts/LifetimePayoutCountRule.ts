import {
    accountsMessage,
    AccountStage,
    PlanKeyResolutionKind,
} from '~/lib/prop-accounts/core';
import {
    type LifetimePayoutCountGate,
    lifetimePayoutCountLimit,
    PayoutGate,
} from '~/lib/prop-calculator/core';

import { type AccountAlert } from './AccountAlert';
import {
    isActive,
    type MonitoredAccount,
    payoutsTakenOf,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class LifetimePayoutCountRule extends AccountAlertRule {
    readonly kind = AlertKind.LifetimePayoutCountNear;

    protected evaluateAccount(
        monitored: MonitoredAccount,
    ): AccountAlert | null {
        if (
            !isActive(monitored) ||
            monitored.account.stage !== AccountStage.Funded ||
            monitored.plan.kind !== PlanKeyResolutionKind.Resolved
        ) {
            return null;
        }
        const limit = lifetimePayoutCountLimit(
            monitored.plan.plan.lifetimeConclusion,
        );
        const taken = payoutsTakenOf(monitored);
        if (limit === null || taken < limit.count - 1) return null;
        const values = { gate: gateOf(limit.gate), limit: limit.count, taken };
        return taken < limit.count
            ? this.alertFor(
                  monitored,
                  AlertSeverity.Warning,
                  accountsMessage('alerts.lifetimePayoutCount.last', values),
              )
            : this.alertFor(
                  monitored,
                  AlertSeverity.Critical,
                  accountsMessage('alerts.lifetimePayoutCount.reached', values),
              );
    }
}

function gateOf(gate: LifetimePayoutCountGate): 'ladder' | 'lifetime' {
    switch (gate) {
        case PayoutGate.AccountConcluded: {
            return 'lifetime';
        }
        case PayoutGate.LadderExhausted: {
            return 'ladder';
        }
    }
}
