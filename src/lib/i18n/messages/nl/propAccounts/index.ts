import { type propAccountsMessages } from '~/lib/i18n/messages/en/propAccounts';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchAccountStateMessages } from './accountState';
import { dutchAlertKindMessages, dutchAlertMessages } from './alerts';
import {
    dutchAccountEventKindMessages,
    dutchBankrollTransferKindMessages,
    dutchBustCauseMessages,
    dutchFeeKindMessages,
    dutchFirmEngagementReasonMessages,
    dutchFirmEngagementStatusMessages,
    dutchFirmMessages,
    dutchListMessages,
    dutchPayoutStatusMessages,
    dutchReportedPayoutBasisMessages,
    dutchRoundStatusMessages,
    dutchSampleLevelMessages,
    dutchSnapshotHintMessages,
    dutchStageCountMessages,
    dutchStoredAccountMessages,
    dutchViolationSourceMessages,
} from './core';
import { dutchCsvFailureMessages } from './csv';
import { dutchLifetimeCapMessages } from './lifetimeCap';
import {
    dutchBustEvidenceMessages,
    dutchDayLossMessages,
    dutchLiveTransferMessages,
    dutchMetricNoteMessages,
    dutchSampleNoteMessages,
    dutchScaleGateMessages,
} from './metrics';
import { dutchNextSlotMessages } from './planning';
import {
    dutchAccountStageMessages,
    dutchLedgerOnlyFieldMessages,
    dutchLifecycleRejectionMessages,
    dutchPlanOptInMessages,
    dutchRuleViolationKindMessages,
    dutchSnapshotFieldMessages,
    dutchUnresolvedPlanMessages,
    dutchUpgradeChangeMessages,
} from './shared';

export const dutchPropAccountsMessages: Translated<
    typeof propAccountsMessages
> = {
    accountEventKind: dutchAccountEventKindMessages,
    accountState: dutchAccountStateMessages,
    alertKind: dutchAlertKindMessages,
    alerts: dutchAlertMessages,
    bankrollTransferKind: dutchBankrollTransferKindMessages,
    bustCause: dutchBustCauseMessages,
    bustEvidence: dutchBustEvidenceMessages,
    csvFailure: dutchCsvFailureMessages,
    dayLoss: dutchDayLossMessages,
    feeKind: dutchFeeKindMessages,
    firm: dutchFirmMessages,
    firmEngagementReason: dutchFirmEngagementReasonMessages,
    firmEngagementStatus: dutchFirmEngagementStatusMessages,
    ledgerOnlyField: dutchLedgerOnlyFieldMessages,
    lifecycle: dutchLifecycleRejectionMessages,
    lifetimeCap: dutchLifetimeCapMessages,
    list: dutchListMessages,
    liveTransfer: dutchLiveTransferMessages,
    metricNote: dutchMetricNoteMessages,
    nextSlot: dutchNextSlotMessages,
    payoutStatus: dutchPayoutStatusMessages,
    planOptIn: dutchPlanOptInMessages,
    planUpgrade: '{from} naar {to}',
    reportedPayoutBasis: dutchReportedPayoutBasisMessages,
    roundStatus: dutchRoundStatusMessages,
    ruleViolationKind: dutchRuleViolationKindMessages,
    sampleLevel: dutchSampleLevelMessages,
    sampleNote: dutchSampleNoteMessages,
    scaleGate: dutchScaleGateMessages,
    snapshotField: dutchSnapshotFieldMessages,
    snapshotHint: dutchSnapshotHintMessages,
    stage: dutchAccountStageMessages,
    stageCount: dutchStageCountMessages,
    storedAccount: dutchStoredAccountMessages,
    unresolvedPlan: dutchUnresolvedPlanMessages,
    upgradeChange: dutchUpgradeChangeMessages,
    violationSource: dutchViolationSourceMessages,
};
