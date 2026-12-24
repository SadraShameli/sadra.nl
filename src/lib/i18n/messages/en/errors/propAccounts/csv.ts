export const csvIssueErrorMessages = {
    accountLabelTaken: 'an active account is already labeled "{label}"',
    accountUnknown: 'no active account is labeled "{label}"',
    atPath: '{path}: {problem}',
    choice: 'must be one of: {options}',
    count: 'must be a whole number of 0 or more',
    date: 'must be a real date written as YYYY-MM-DD, in the years {firstYear} to {lastYear}',
    fieldCount:
        'has {actual, plural, one {{actual, number} field} other {{actual, number} fields}}, the header has {expected}',
    firmUnknown:
        'no listed firm and none of your own firms is named "{name}"; add the firm first',
    flag: 'must be yes or no',
    invalidQuotes: 'has a quoted field with text after its closing quote',
    labelRepeated: 'repeats the label "{label}" from row {row}',
    ledgerOnlyField:
        'a ledger-only account takes only {fields}; this field feeds plan rules it does not have',
    ledgerOnlyOptIn:
        'opt-ins apply to modeled plans only; leave it empty on a ledger-only row',
    missingQuotes: 'has a quote that is never closed',
    money: 'must be a dollar amount like 1234.56 with at most 2 decimals, from {min} to {max}',
    planUnresolved:
        'the plan cannot be resolved, so the balances cannot be checked: {problem}',
    required: 'is required',
    roundAmbiguous:
        'more than one of your rounds is named "{label}" (case-insensitively); rename one of them before importing',
    roundUnknown: 'none of your rounds is named "{label}"; add the round first',
    snapshotStored:
        'a snapshot for this account and date is already stored; remove it first or use another date',
} as const;
