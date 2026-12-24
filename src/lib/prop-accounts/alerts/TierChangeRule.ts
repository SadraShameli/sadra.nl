import {
    type AccountsMessage,
    accountsMessage,
    type AccountsPart,
    conjunctionPart,
    dollarsPart,
} from '~/lib/prop-accounts/core';
import { AccountStateKind } from '~/lib/prop-accounts/metrics';
import { TradingPhase } from '~/lib/prop-calculator';
import {
    type ReconstructedAccount,
    ReconstructedLiveKind,
} from '~/lib/prop-calculator/advisor';

import { type AccountAlert } from './AccountAlert';
import { isActive, type MonitoredAccount } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

interface TierSignature {
    readonly dailyLossLimit: null | number;
    readonly microContractLimit: null | number;
    readonly miniContractLimit: null | number;
}

export class TierChangeRule extends AccountAlertRule {
    readonly kind = AlertKind.TierChange;

    protected evaluateAccount(
        monitored: MonitoredAccount,
    ): AccountAlert | null {
        if (
            !isActive(monitored) ||
            monitored.accountState?.kind !== AccountStateKind.Reconstructed
        ) {
            return null;
        }
        const { latest, previous } = monitored.accountState;
        if (previous === null) return null;
        const latestSignature = tierSignatureOf(latest.reconstructed);
        const previousSignature = tierSignatureOf(previous.reconstructed);
        return latestSignature === null ||
            previousSignature === null ||
            isSameSignature(latestSignature, previousSignature)
            ? null
            : this.alertFor(
                  monitored,
                  AlertSeverity.Info,
                  tierChangeMessage(previousSignature, latestSignature),
              );
    }
}

function isSameSignature(left: TierSignature, right: TierSignature): boolean {
    return (
        left.dailyLossLimit === right.dailyLossLimit &&
        left.miniContractLimit === right.miniContractLimit &&
        left.microContractLimit === right.microContractLimit
    );
}

function limitPart(value: null | number): AccountsPart | number {
    return value ?? accountsMessage('alerts.tierChange.noLimit');
}

function lossLimitPart(value: null | number): AccountsPart {
    return value === null
        ? accountsMessage('alerts.tierChange.noLimit')
        : dollarsPart(value);
}

function tierChangeMessage(
    previous: TierSignature,
    latest: TierSignature,
): AccountsMessage {
    const changes: AccountsPart[] = [];
    if (previous.dailyLossLimit !== latest.dailyLossLimit) {
        changes.push(
            accountsMessage('alerts.tierChange.dailyLossLimit', {
                from: lossLimitPart(previous.dailyLossLimit),
                to: lossLimitPart(latest.dailyLossLimit),
            }),
        );
    }
    if (previous.miniContractLimit !== latest.miniContractLimit) {
        changes.push(
            accountsMessage('alerts.tierChange.miniContracts', {
                from: limitPart(previous.miniContractLimit),
                to: limitPart(latest.miniContractLimit),
            }),
        );
    }
    if (previous.microContractLimit !== latest.microContractLimit) {
        changes.push(
            accountsMessage('alerts.tierChange.microContracts', {
                from: limitPart(previous.microContractLimit),
                to: limitPart(latest.microContractLimit),
            }),
        );
    }
    return accountsMessage('alerts.tierChange.message', {
        changes: conjunctionPart(changes),
    });
}

function tierSignatureOf(account: ReconstructedAccount): null | TierSignature {
    switch (account.kind) {
        case ReconstructedLiveKind.Live: {
            if (account.livePlan === null || account.state === null) {
                return null;
            }
            const { livePlan, state } = account;
            const { micros, minis } = livePlan.liveContractLimitsFor(state);
            return {
                dailyLossLimit: livePlan.dailyLossLimitFor(state),
                microContractLimit: micros,
                miniContractLimit: minis,
            };
        }
        case TradingPhase.Eval:
        case TradingPhase.Funded: {
            return {
                dailyLossLimit: account.resolvedDailyLossLimit,
                microContractLimit: account.microContractLimit ?? null,
                miniContractLimit: account.contractLimit,
            };
        }
    }
}
