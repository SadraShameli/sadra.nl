import {
    type AccountsMessage,
    accountsMessage,
    dollarsPart,
    percentPart,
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
                  messageFor(ratio, context),
              );
    }
}

function messageFor(
    ratio: CushionRatio,
    context: AlertContext,
): AccountsMessage {
    const amount = dollarsPart(ratio.basisAmount ?? 0);
    const cushion = dollarsPart(ratio.cushion ?? 0);
    const limit = thresholdFor(ratio, context);
    switch (ratio.basis) {
        case CushionRatioBasis.Eval: {
            return accountsMessage('alerts.nearFloor.eval', {
                amount,
                cushion,
                share: percentPart(limit),
            });
        }
        case CushionRatioBasis.Funded: {
            return accountsMessage('alerts.nearFloor.funded', {
                amount,
                basis:
                    ratio.fundedRiskBasis ===
                    FundedRiskBasis.PersonalMaxRiskPerTrade
                        ? 'personal'
                        : 'rulebook',
                cushion,
                trades: limit,
            });
        }
        case CushionRatioBasis.Live: {
            return accountsMessage('alerts.nearFloor.live', {
                amount,
                cushion,
            });
        }
    }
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
