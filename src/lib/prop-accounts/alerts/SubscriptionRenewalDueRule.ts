import {
    accountsMessage,
    AccountStage,
    CentsDisplay,
    centsPart,
    datePart,
    PlanKeyResolutionKind,
    usdCentsFromDollars,
} from '~/lib/prop-accounts/core';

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
import { TradingSessionCalendar } from './TradingSessionCalendar';

export const SUBSCRIPTION_CYCLE_DAYS = 30;
export const SUBSCRIPTION_RENEWAL_WARNING_DAYS = 3;

export class SubscriptionRenewalDueRule extends AccountAlertRule {
    readonly kind = AlertKind.SubscriptionRenewalDue;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        if (
            !isActive(monitored) ||
            !isModeledMonitored(monitored) ||
            monitored.account.stage !== AccountStage.Eval ||
            monitored.plan.kind !== PlanKeyResolutionKind.Resolved
        ) {
            return null;
        }
        const fee = monitored.plan.plan.fees.monthlySubscription;
        if (fee <= 0) return null;
        const purchasedOn = monitored.account.purchasedOn;
        const elapsed = TradingSessionCalendar.daysBetween(
            purchasedOn,
            context.today,
        );
        if (elapsed < 0) return null;
        const daysUntil = daysUntilRenewal(elapsed);
        if (daysUntil > SUBSCRIPTION_RENEWAL_WARNING_DAYS) return null;
        const renewsOn = TradingSessionCalendar.addDays(
            context.today,
            daysUntil,
        );
        const feeCents = usdCentsFromDollars(fee);
        return this.alertFor(
            monitored,
            AlertSeverity.Info,
            accountsMessage('alerts.subscriptionRenewal', {
                cycleDays: SUBSCRIPTION_CYCLE_DAYS,
                daysUntil,
                fee: centsPart(feeCents, CentsDisplay.Always),
                purchasedOn: datePart(purchasedOn),
                renewsOn: datePart(renewsOn),
            }),
            [AlertDisclosure.ThirtyDayBillingCycle],
        );
    }
}

function daysUntilRenewal(elapsedDays: number): number {
    const intoCycle = elapsedDays % SUBSCRIPTION_CYCLE_DAYS;
    return intoCycle === 0 && elapsedDays > 0
        ? 0
        : SUBSCRIPTION_CYCLE_DAYS - intoCycle;
}
