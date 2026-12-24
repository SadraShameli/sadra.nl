import { type propAccountsErrorMessages } from '~/lib/i18n/messages/en/errors/propAccounts';
import {
    dutchAccountStageMessages,
    dutchLedgerOnlyFieldMessages,
    dutchLifecycleRejectionMessages,
    dutchPlanOptInMessages,
    dutchRuleViolationKindMessages,
    dutchSnapshotFieldMessages,
    dutchUnresolvedPlanMessages,
    dutchUpgradeChangeMessages,
} from '~/lib/i18n/messages/nl/propAccounts/shared';
import { type Translated } from '~/lib/i18n/messages/Translated';

import { dutchAccountPagesErrorMessages } from './accountPages';
import { dutchCsvIssueErrorMessages } from './csv';
import { dutchAccountFormMessages } from './form';
import {
    dutchAccountMutationErrorMessages,
    dutchDatabaseErrorMessages,
    dutchEventErrorMessages,
    dutchNotOwnedErrorMessages,
    dutchRateLimitErrorMessages,
    dutchRoundErrorMessages,
    dutchSnapshotErrorMessages,
    dutchViolationErrorMessages,
} from './mutations';
import {
    dutchQuotaErrorMessages,
    dutchRecordErrorMessages,
    dutchRecordNotFoundErrorMessages,
    dutchStoredRecordErrorMessages,
} from './records';
import {
    dutchAccountSchemaErrorMessages,
    dutchEntryErrorMessages,
    dutchRecordSchemaErrorMessages,
} from './schema';

export const dutchPropAccountsErrorMessages: Translated<
    typeof propAccountsErrorMessages
> = {
    account: dutchAccountMutationErrorMessages,
    accountField: dutchAccountSchemaErrorMessages,
    accountPages: dutchAccountPagesErrorMessages,
    csv: dutchCsvIssueErrorMessages,
    database: dutchDatabaseErrorMessages,
    entry: dutchEntryErrorMessages,
    event: dutchEventErrorMessages,
    form: dutchAccountFormMessages,
    ledgerOnlyField: dutchLedgerOnlyFieldMessages,
    lifecycle: dutchLifecycleRejectionMessages,
    notOwned: dutchNotOwnedErrorMessages,
    planOptIn: dutchPlanOptInMessages,
    planOptInNotOffered: '{problem}: {optIn}',
    quota: dutchQuotaErrorMessages,
    rateLimit: dutchRateLimitErrorMessages,
    record: dutchRecordErrorMessages,
    recordField: dutchRecordSchemaErrorMessages,
    recordNotFound: dutchRecordNotFoundErrorMessages,
    round: dutchRoundErrorMessages,
    ruleViolationKind: dutchRuleViolationKindMessages,
    snapshot: dutchSnapshotErrorMessages,
    snapshotField: dutchSnapshotFieldMessages,
    stage: dutchAccountStageMessages,
    storedRecord: dutchStoredRecordErrorMessages,
    unlistedFirm: 'Firm niet in de lijst',
    unresolvedPlan: dutchUnresolvedPlanMessages,
    upgradeChange: dutchUpgradeChangeMessages,
    violation: dutchViolationErrorMessages,
};
