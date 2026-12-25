import {
    accountsMessage,
    AccountStage,
    datePart,
    findStoredFirm,
    PlanKeyResolutionKind,
    type StoredFirmId,
} from '~/lib/prop-accounts/core';
import {
    isoDaysBetween,
    type Plan,
    PolicyVerification,
    TradingPhase,
} from '~/lib/prop-calculator';

import { type AccountAlert, AlertDisclosure } from './AccountAlert';
import {
    type AlertContext,
    isActive,
    isModeledMonitored,
    type MonitoredAccount,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

const WARNING_LEAD_DAYS = 2;

export class IdleSessionLimitRule extends AccountAlertRule {
    readonly kind = AlertKind.IdleSessionLimit;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        if (
            !isActive(monitored) ||
            !isModeledMonitored(monitored) ||
            monitored.plan.kind !== PlanKeyResolutionKind.Resolved
        ) {
            return null;
        }
        const phase = phaseFor(monitored.account.stage);
        if (phase === null) return null;
        const limit = monitored.plan.plan.maxConsecutiveIdleDaysFor(phase);
        if (
            limit === null ||
            hasVerifiedCalendarPolicy(
                monitored.planKey.firmId,
                monitored.plan.plan,
                phase,
            )
        ) {
            return null;
        }
        const lastTradedOn = monitored.latestSnapshot?.lastTradedOn ?? null;
        if (lastTradedOn === null) return null;
        const idleDays = isoDaysBetween(lastTradedOn, context.today);
        if (idleDays < limit - WARNING_LEAD_DAYS) return null;
        const severity =
            idleDays >= limit ? AlertSeverity.Critical : AlertSeverity.Warning;
        return this.alertFor(
            monitored,
            severity,
            accountsMessage('alerts.idleSessionLimit', {
                idleDays,
                lastTradedOn: datePart(lastTradedOn),
                limit,
            }),
            [AlertDisclosure.SessionLimitApproximatedAsCalendarDays],
        );
    }
}

function hasVerifiedCalendarPolicy(
    firmId: StoredFirmId,
    plan: Plan,
    phase: TradingPhase,
): boolean {
    const firm = findStoredFirm(firmId);
    if (firm === undefined) return false;
    const policy = firm.accountPolicy.inactivityFor(plan, phase);
    return policy.source?.verification === PolicyVerification.Confirmed;
}

function phaseFor(stage: AccountStage): null | TradingPhase {
    switch (stage) {
        case AccountStage.Eval: {
            return TradingPhase.Eval;
        }
        case AccountStage.Funded: {
            return TradingPhase.Funded;
        }
        case AccountStage.Live: {
            return null;
        }
    }
}
