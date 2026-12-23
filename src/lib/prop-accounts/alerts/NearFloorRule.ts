import {
    type AccountsMessage,
    accountsMessage,
    dollarsPart,
} from '~/lib/prop-accounts/core';
import {
    AccountStateKind,
    type CushionRatio,
    CushionRatioBasis,
    cushionRatioOf,
    FundedRiskBasis,
} from '~/lib/prop-accounts/metrics';

import { type AccountAlert } from './AccountAlert';
import {
    type AlertContext,
    isActive,
    type MonitoredAccount,
} from './AlertContext';
import { AlertKind } from './AlertKind';
import { AccountAlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class NearFloorRule extends AccountAlertRule {
    readonly kind = AlertKind.NearFloor;

    protected evaluateAccount(
        monitored: MonitoredAccount,
        context: AlertContext,
    ): AccountAlert | null {
        if (!isActive(monitored)) return null;
        const state = monitored.accountState;
        if (state?.kind !== AccountStateKind.Reconstructed) return null;
        const ratio = cushionRatioOf(
            context.rulebook,
            state.latest.reconstructed,
        );
        return ratio.ratio === null ||
            ratio.ratio >= thresholdFor(ratio, context)
            ? null
            : this.alertFor(
                  monitored,
                  AlertSeverity.Warning,
                  messageFor(ratio),
              );
    }
}

function messageFor(ratio: CushionRatio): AccountsMessage {
    return accountsMessage('alerts.nearFloor', {
        amount: dollarsPart(ratio.basisAmount ?? 0),
        basis:
            ratio.fundedRiskBasis === FundedRiskBasis.PersonalMaxRiskPerTrade
                ? 'personal'
                : ratio.basis,
        cushion: dollarsPart(ratio.cushion ?? 0),
    });
}

function thresholdFor(ratio: CushionRatio, context: AlertContext): number {
    switch (ratio.basis) {
        case CushionRatioBasis.Eval: {
            return context.rulebook.alerts.evalNearFloorDrawdownFraction;
        }
        case CushionRatioBasis.Funded: {
            return context.rulebook.alerts.fundedNearFloorRiskMultiple;
        }
        case CushionRatioBasis.Live: {
            return 1;
        }
    }
}
