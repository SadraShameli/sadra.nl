import {
    type AccountsMessage,
    accountsMessage,
    AccountStage,
    isEndedStatus,
} from '~/lib/prop-accounts/core';
import { PolicyVerification, SimAccountEffect } from '~/lib/prop-calculator';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import {
    type AlertContext,
    type ResolvedFirmAccount,
    resolvedFirmAccountsOf,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class LiveExclusivityRule extends AlertRule {
    readonly kind = AlertKind.LiveExclusivity;

    private firmAlert(
        group: readonly ResolvedFirmAccount[],
    ): readonly AccountAlert[] {
        const live = group.find(
            (entry) => entry.monitored.account.stage === AccountStage.Live,
        );
        if (live === undefined) return [];
        const siblings = group.filter(
            (entry) =>
                entry.monitored.account.id !== live.monitored.account.id &&
                (entry.monitored.account.stage === AccountStage.Eval ||
                    entry.monitored.account.stage === AccountStage.Funded),
        );
        if (siblings.length === 0) return [];
        const policy = live.firm.accountPolicy.liveExclusivityFor(live.plan);
        if (policy.source?.verification !== PolicyVerification.Confirmed) {
            return [];
        }
        const message = effectMessage(
            policy.simAccountEffect,
            live.monitored.account.label,
        );
        if (message === null) return [];
        return [
            {
                disclosures: [],
                kind: this.kind,
                message,
                severity: AlertSeverity.Warning,
                subject: {
                    accountIds: [
                        live.monitored.account.id,
                        ...siblings.map((entry) => entry.monitored.account.id),
                    ],
                    kind: AlertSubjectKind.Portfolio,
                },
            },
        ];
    }

    evaluate(context: AlertContext): readonly AccountAlert[] {
        const byFirmId = Map.groupBy(
            resolvedFirmAccountsOf(context).filter(
                (entry) => !isEndedStatus(entry.monitored.account.status),
            ),
            (entry) => entry.monitored.planKey.firmId,
        );
        return byFirmId
            .values()
            .flatMap((group) => this.firmAlert(group))
            .toArray();
    }
}

function effectMessage(
    effect: SimAccountEffect,
    account: string,
): AccountsMessage | null {
    switch (effect) {
        case SimAccountEffect.Closed: {
            return accountsMessage('alerts.liveExclusivity.closed', {
                account,
            });
        }
        case SimAccountEffect.Dormant: {
            return accountsMessage('alerts.liveExclusivity.dormant', {
                account,
            });
        }
        case SimAccountEffect.Unknown: {
            return null;
        }
        case SimAccountEffect.UpgradedAccountOnHold: {
            return accountsMessage('alerts.liveExclusivity.onHold', {
                account,
            });
        }
    }
}
