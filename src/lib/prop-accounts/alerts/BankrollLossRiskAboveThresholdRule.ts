import {
    type RealizedLossRisk,
    RealizedSampleKind,
    type RealizedSampleNote,
} from '~/lib/prop-accounts/bankroll';
import {
    type AccountsMessage,
    accountsMessage,
    centsPart,
    percentPart,
    simulatedSharePart,
} from '~/lib/prop-accounts/core';
import { roundCents } from '~/lib/prop-accounts/metrics';
import {
    EconomicsReason,
    independentBatches,
} from '~/lib/prop-calculator/economics';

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
        if (threshold === null || result === null || result.sampleCount === 0)
            return [];
        const { sampleNote } = result;
        const message =
            sampleNote === null
                ? messageOf(result, threshold)
                : sampleNoteMessageOf(sampleNote, threshold);
        if (message === null) return [];
        const isChecked =
            sampleNote === null ||
            sampleNote.kind === RealizedSampleKind.AllLost;
        return [
            {
                disclosures: [],
                kind: isChecked
                    ? this.kind
                    : AlertKind.BankrollLossRiskNotChecked,
                message,
                severity: isChecked
                    ? AlertSeverity.Warning
                    : AlertSeverity.Info,
                subject: { accountIds: [], kind: AlertSubjectKind.Portfolio },
            },
        ];
    }
}

function messageOf(
    result: RealizedLossRisk,
    threshold: number,
): AccountsMessage | null {
    const sample = result.sampleCount;
    if (result.reason === EconomicsReason.NoPositiveEdge) {
        return accountsMessage('alerts.bankrollLossRisk.noPositiveEdge', {
            net: centsPart(roundCents(result.meanNetPerAttemptCents)),
            sample,
            threshold: percentPart(threshold),
        });
    }
    const { batchLossProbability } = result;
    return batchLossProbability === null ||
        batchLossProbability.value <= threshold
        ? null
        : accountsMessage('alerts.bankrollLossRisk.aboveThreshold', {
              attempts: result.attempts ?? 0,
              risk: simulatedSharePart(
                  batchLossProbability.value,
                  independentBatches(sample, result.attempts ?? 1),
              ),
              sample,
              threshold: percentPart(threshold),
          });
}

function sampleNoteMessageOf(
    note: RealizedSampleNote,
    threshold: number,
): AccountsMessage {
    const values = { note: note.message, threshold: percentPart(threshold) };
    switch (note.kind) {
        case RealizedSampleKind.AllLost: {
            return accountsMessage('alerts.bankrollLossRisk.allLost', values);
        }
        case RealizedSampleKind.NoneLost:
        case RealizedSampleKind.TooFew: {
            return accountsMessage(
                'alerts.bankrollLossRisk.notChecked',
                values,
            );
        }
    }
}
