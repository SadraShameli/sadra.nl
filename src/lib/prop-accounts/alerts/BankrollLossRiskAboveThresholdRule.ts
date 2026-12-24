import { formatPercent, formatSimulatedShare } from '~/lib/format';
import {
    type RealizedLossRisk,
    RealizedSampleKind,
    type RealizedSampleNote,
} from '~/lib/prop-accounts/bankroll';
import { formatUsdCents } from '~/lib/prop-accounts/core';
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

function messageOf(result: RealizedLossRisk, threshold: number): null | string {
    const sample = `(n=${String(result.sampleCount)}, copied accounts count once)`;
    if (result.reason === EconomicsReason.NoPositiveEdge) {
        return `Your realized net is ${formatUsdCents(roundCents(result.meanNetPerAttemptCents))} per attempt ${sample}, so there is no positive edge: more attempts are not expected to make money, and no minimum bankroll can be given for your ${formatPercent(threshold)} loss-risk threshold`;
    }
    const { batchLossProbability } = result;
    return batchLossProbability === null ||
        batchLossProbability.value <= threshold
        ? null
        : `Your realized P(batch net < 0) is ${formatSimulatedShare(batchLossProbability.value, independentBatches(result.sampleCount, result.attempts ?? 1))} at the ${String(result.attempts ?? 0)} attempts your available bankroll buys ${sample}, above your ${formatPercent(threshold)} threshold`;
}

function sampleNoteMessageOf(
    note: RealizedSampleNote,
    threshold: number,
): string {
    const limit = `your ${formatPercent(threshold)} loss-risk threshold`;
    switch (note.kind) {
        case RealizedSampleKind.AllLost: {
            return `${note.text}, so no bankroll can be shown to meet ${limit}`;
        }
        case RealizedSampleKind.NoneLost:
        case RealizedSampleKind.TooFew: {
            return `${note.text}; ${limit} cannot be checked yet`;
        }
    }
}
