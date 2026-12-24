import {
    accountsMessage,
    percentPart,
    sampleAdequacy,
    SampleKind,
    SampleLevel,
} from '~/lib/prop-accounts/core';
import { EconomicsReason } from '~/lib/prop-calculator/economics';

import { type AccountAlert, AlertSubjectKind } from './AccountAlert';
import { type AlertContext } from './AlertContext';
import { AlertKind } from './AlertKind';
import { AlertRule } from './AlertRule';
import { AlertSeverity } from './AlertSeverity';

export class BankrollLossRiskAboveThresholdRule extends AlertRule {
    readonly kind = AlertKind.BankrollLossRiskAboveThreshold;

    evaluate(context: AlertContext): readonly AccountAlert[] {
        const threshold = context.rulebook.bankroll.lossRiskThreshold;
        const result = context.realizedLossRisk;
        if (
            threshold === null ||
            result === null ||
            result.reason === EconomicsReason.NoPositiveEdge
        )
            return [];
        const sampleLevel = sampleAdequacy(
            SampleKind.EvalAttempts,
            result.sampleCount,
            context.rulebook.samples,
        );
        if (
            sampleLevel === null ||
            sampleLevel === SampleLevel.None ||
            result.batchLossProbability === null ||
            result.batchLossProbability.value <= threshold
        )
            return [];
        return [
            {
                disclosures: [],
                kind: this.kind,
                message: accountsMessage('alerts.bankrollLossRisk', {
                    attempts: result.attempts ?? 0,
                    risk: percentPart(result.batchLossProbability.value),
                    sample: result.sampleCount,
                    threshold: percentPart(threshold),
                }),
                severity: AlertSeverity.Warning,
                subject: { accountIds: [], kind: AlertSubjectKind.Portfolio },
            },
        ];
    }
}
