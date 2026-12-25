export const csvIssueErrorMessages = {
    accountLabelTaken:
        'You already have an account called “{label}”. Choose another name.',
    accountUnknown: 'You have no active account called “{label}”.',
    choice: 'Use one of these: {options}.',
    count: 'Enter a whole number of 0 or more.',
    date: 'Enter a date like 2026-12-24, from {firstYear} to {lastYear}.',
    fieldCount:
        'This line has {actual, plural, one {{actual, number} field} other {{actual, number} fields}}, the first line has {expected}.',
    firmUnknown:
        'There is no firm called “{name}”. Check the name or add the firm first.',
    flag: 'Enter yes or no.',
    invalidQuotes:
        'This line has text after a closing quote. Put the quotes around the whole field.',
    labelRepeated:
        'Line {row} already has the name “{label}”. Choose another name.',
    ledgerOnlyField:
        'Leave this empty: for this account you only keep track of {fields}.',
    ledgerOnlyOptIn:
        'Leave this empty for an account that only keeps track of the money.',
    missingQuotes: 'This line has a quote that is never closed.',
    money: 'Enter an amount in dollars, like 1234.56.',
    planUnknown:
        '{firm} has no plan “{plan}” of this size. See “Plan codes” for the names.',
    planUnresolved:
        'The plan of this account cannot be read, so the balance cannot be checked. {problem}',
    required: 'Fill this in.',
    roundAmbiguous:
        'You have more than one round called “{label}”. Rename one of them first.',
    roundUnknown:
        'You have no open round called “{label}”. Add the round first.',
    snapshotStored:
        'This account already has a balance on this date. Delete it first or use another date.',
} as const;
