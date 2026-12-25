export const propOverviewNoticesMessages = {
    corruptTags:
        'The tags of {count, plural, one {{count, number} account} other {{count, number} accounts}} cannot be read: {accounts}. Save the account with new tags to repair it.',
    eventWindow: 'Events older than {years} years are not counted.',
    ledgerOnly:
        '{count, plural, one {{count, number} account has} other {{count, number} accounts have}} no plan: {accounts}. {count, plural, one {It counts} other {They count}} in the money, not in the figures per plan.',
    readIssues:
        'Your own limits of {count, plural, one {{count, number} account} other {{count, number} accounts}} cannot be read: {accounts}. There is no advice until this is repaired.',
    rejectedEvents:
        '{count, plural, one {{count, number} event does} other {{count, number} events do}} not fit the history of the account and {count, plural, one {is} other {are}} not counted.',
    timelineMismatch:
        'The events of {count, plural, one {{count, number} account do not fit its} other {{count, number} accounts do not fit their}} current stage: {accounts}. The figures follow the events.',
    unallocatedNet:
        '{amount} from {count, plural, one {{count, number} month} other {{count, number} months}} without a funded account is not in the result per account.',
    undatedPayouts:
        '{count, plural, one {{count, number} payout has} other {{count, number} payouts have}} no date and {count, plural, one {is} other {are}} not counted per month. Fill in the date.',
    unmatchedRows:
        '{count, plural, one {{count, number} row has} other {{count, number} rows have}} no account and {count, plural, one {is} other {are}} not counted.',
    unmeasuredSlots:
        '{count, plural, one {{count, number} funded account has} other {{count, number} funded accounts have}} no funded date, so {amount} is not in the result per account.',
    unresolved:
        '{count, plural, one {{count, number} account has} other {{count, number} accounts have}} an old plan: {accounts}. {count, plural, one {It counts} other {They count}} in the money, not in the figures per plan.',
} as const;
