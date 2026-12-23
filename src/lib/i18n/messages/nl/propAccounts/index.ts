import { type propAccountsMessages } from '~/lib/i18n/messages/en/propAccounts';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchAlertKindMessages, dutchAlertMessages } from './alerts';
import {
    dutchBankrollTransferKindMessages,
    dutchBustCauseMessages,
    dutchFirmEngagementReasonMessages,
    dutchFirmEngagementStatusMessages,
    dutchFirmMessages,
    dutchListMessages,
    dutchReportedPayoutBasisMessages,
    dutchRoundStatusMessages,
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
    alertKind: dutchAlertKindMessages,
    alerts: dutchAlertMessages,
    bankrollTransferKind: dutchBankrollTransferKindMessages,
    bustCause: dutchBustCauseMessages,
    bustEvidence: dutchBustEvidenceMessages,
    csvFailure: dutchCsvFailureMessages,
    dayLoss: dutchDayLossMessages,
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
    planOptIn: dutchPlanOptInMessages,
    reportedPayoutBasis: dutchReportedPayoutBasisMessages,
    roundStatus: dutchRoundStatusMessages,
    ruleViolationKind: dutchRuleViolationKindMessages,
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
