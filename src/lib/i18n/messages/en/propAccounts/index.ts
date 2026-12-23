import { alertKindMessages, alertMessages } from './alerts';
import {
    bankrollTransferKindMessages,
    bustCauseMessages,
    firmEngagementReasonMessages,
    firmEngagementStatusMessages,
    firmMessages,
    listMessages,
    reportedPayoutBasisMessages,
    roundStatusMessages,
    snapshotHintMessages,
    stageCountMessages,
    storedAccountMessages,
    violationSourceMessages,
} from './core';
import { csvFailureMessages } from './csv';
import { lifetimeCapMessages } from './lifetimeCap';
import {
    bustEvidenceMessages,
    dayLossMessages,
    liveTransferMessages,
    metricNoteMessages,
    scaleGateMessages,
} from './metrics';
import { nextSlotMessages } from './planning';
import {
    accountStageMessages,
    ledgerOnlyFieldMessages,
    lifecycleRejectionMessages,
    planOptInMessages,
    ruleViolationKindMessages,
    snapshotFieldMessages,
    unresolvedPlanMessages,
    upgradeChangeMessages,
} from './shared';

export const propAccountsMessages = {
    alertKind: alertKindMessages,
    alerts: alertMessages,
    bankrollTransferKind: bankrollTransferKindMessages,
    bustCause: bustCauseMessages,
    bustEvidence: bustEvidenceMessages,
    csvFailure: csvFailureMessages,
    dayLoss: dayLossMessages,
    firm: firmMessages,
    firmEngagementReason: firmEngagementReasonMessages,
    firmEngagementStatus: firmEngagementStatusMessages,
    ledgerOnlyField: ledgerOnlyFieldMessages,
    lifecycle: lifecycleRejectionMessages,
    lifetimeCap: lifetimeCapMessages,
    list: listMessages,
    liveTransfer: liveTransferMessages,
    metricNote: metricNoteMessages,
    nextSlot: nextSlotMessages,
    planOptIn: planOptInMessages,
    reportedPayoutBasis: reportedPayoutBasisMessages,
    roundStatus: roundStatusMessages,
    ruleViolationKind: ruleViolationKindMessages,
    scaleGate: scaleGateMessages,
    snapshotField: snapshotFieldMessages,
    snapshotHint: snapshotHintMessages,
    stage: accountStageMessages,
    stageCount: stageCountMessages,
    storedAccount: storedAccountMessages,
    unresolvedPlan: unresolvedPlanMessages,
    upgradeChange: upgradeChangeMessages,
    violationSource: violationSourceMessages,
} as const;
