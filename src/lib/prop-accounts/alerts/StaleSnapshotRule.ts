import {
    accountsMessage,
    AccountStage,
    datePart,
} from '~/lib/prop-accounts/core';
import {
    AccountStateKind,
    AccountStateUnavailableKind,
} from '~/lib/prop-accounts/metrics';

import { type AccountAlert } from './AccountAlert';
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

export class StaleSnapshotRule extends AccountAlertRule {
    readonly kind = AlertKind.StaleSnapshot;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        if (!isActive(monitored) || !isModeledMonitored(monitored)) {
            return null;
        }
        const snapshot = monitored.latestSnapshot;
        if (snapshot === null) {
            return this.alertFor(
                monitored,
                AlertSeverity.Warning,
                accountsMessage('alerts.staleSnapshot.missing'),
            );
        }
        const { accountState } = monitored;
        if (
            accountState?.kind === AccountStateKind.Unavailable &&
            accountState.reason.kind ===
                AccountStateUnavailableKind.AccountRestarted
        ) {
            return this.alertFor(
                monitored,
                AlertSeverity.Warning,
                accountsMessage('alerts.staleSnapshot.restarted'),
            );
        }
        const { stage } = monitored.account;
        switch (stage) {
            case AccountStage.Eval:
            case AccountStage.Live: {
                const session = TradingSessionCalendar.lastSessionBefore(
                    context.today,
                );
                return TradingSessionCalendar.isStale(
                    stage,
                    snapshot.asOf,
                    context.today,
                    context.rulebook.review.fundedStaleDays,
                )
                    ? this.alertFor(
                          monitored,
                          AlertSeverity.Warning,
                          accountsMessage(
                              'alerts.staleSnapshot.beforeSession',
                              {
                                  asOf: datePart(snapshot.asOf),
                              },
                          ),
                          [session.disclosure],
                      )
                    : null;
            }
            case AccountStage.Funded: {
                const age = TradingSessionCalendar.daysBetween(
                    snapshot.asOf,
                    context.today,
                );
                const staleDays = context.rulebook.review.fundedStaleDays;
                return TradingSessionCalendar.isStale(
                    stage,
                    snapshot.asOf,
                    context.today,
                    staleDays,
                )
                    ? this.alertFor(
                          monitored,
                          AlertSeverity.Warning,
                          accountsMessage('alerts.staleSnapshot.funded', {
                              age,
                              asOf: datePart(snapshot.asOf),
                              staleDays,
                          }),
                      )
                    : null;
            }
        }
    }
}
