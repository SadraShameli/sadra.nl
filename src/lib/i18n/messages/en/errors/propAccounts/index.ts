import {
    accountStageMessages,
    ledgerOnlyFieldMessages,
    lifecycleRejectionMessages,
    planOptInMessages,
    ruleViolationKindMessages,
    snapshotFieldMessages,
    unresolvedPlanMessages,
    upgradeChangeMessages,
} from '~/lib/i18n/messages/en/propAccounts/shared';

import { accountPagesErrorMessages } from './accountPages';
import { csvIssueErrorMessages } from './csv';
import { accountFormMessages } from './form';
import {
    accountMutationErrorMessages,
    databaseErrorMessages,
    eventErrorMessages,
    notOwnedErrorMessages,
    rateLimitErrorMessages,
    roundErrorMessages,
    snapshotErrorMessages,
    violationErrorMessages,
} from './mutations';
import {
    quotaErrorMessages,
    recordErrorMessages,
    recordNotFoundErrorMessages,
    storedRecordErrorMessages,
} from './records';
import {
    accountSchemaErrorMessages,
    entryErrorMessages,
    recordSchemaErrorMessages,
} from './schema';

export const propAccountsErrorMessages = {
    account: accountMutationErrorMessages,
    accountField: accountSchemaErrorMessages,
    accountPages: accountPagesErrorMessages,
    csv: csvIssueErrorMessages,
    database: databaseErrorMessages,
    entry: entryErrorMessages,
    event: eventErrorMessages,
    form: accountFormMessages,
    ledgerOnlyField: ledgerOnlyFieldMessages,
    lifecycle: lifecycleRejectionMessages,
    notOwned: notOwnedErrorMessages,
    planOptIn: planOptInMessages,
    planOptInNotOffered: '{problem}: {optIn}',
    quota: quotaErrorMessages,
    rateLimit: rateLimitErrorMessages,
    record: recordErrorMessages,
    recordField: recordSchemaErrorMessages,
    recordNotFound: recordNotFoundErrorMessages,
    round: roundErrorMessages,
    ruleViolationKind: ruleViolationKindMessages,
    snapshot: snapshotErrorMessages,
    snapshotField: snapshotFieldMessages,
    stage: accountStageMessages,
    storedRecord: storedRecordErrorMessages,
    unlistedFirm: 'Unlisted firm',
    unresolvedPlan: unresolvedPlanMessages,
    upgradeChange: upgradeChangeMessages,
    violation: violationErrorMessages,
} as const;
