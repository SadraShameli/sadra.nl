export const quotaErrorMessages = {
    accounts: 'You can keep at most {limit} accounts',
    'bankroll-transfers': 'You can keep at most {limit} bankroll transfers',
    'copy-groups': 'You can keep at most {limit} copy groups',
    decisions: 'You can keep at most {limit} sizing decisions',
    events: 'You can keep at most {limit} account events',
    'external-firms': 'You can keep at most {limit} external firms',
    fees: 'You can keep at most {limit} fees',
    'firm-engagements': 'You can keep at most {limit} firm statuses',
    'firm-statements': 'You can keep at most {limit} firm statements',
    payouts: 'You can keep at most {limit} payouts',
    rounds: 'You can keep at most {limit} rounds',
    scenarios: 'You can keep at most {limit} saved scenarios',
    snapshots: 'You can keep at most {limit} balance snapshots',
    violations: 'You can keep at most {limit} rule violations',
} as const;

export const recordErrorMessages = {
    account: 'account',
    'account event': 'account event',
    'bankroll transfer': 'bankroll transfer',
    'copy group': 'copy group',
    'external firm': 'external firm',
    fee: 'fee',
    'firm statement': 'firm statement',
    'firm status': 'firm status',
    payout: 'payout',
    round: 'round',
    rulebook: 'rulebook',
    'rule violation': 'rule violation',
    'saved scenario': 'saved scenario',
    'sizing decision': 'sizing decision',
    snapshot: 'snapshot',
} as const;

export const recordNotFoundErrorMessages = {
    account: 'Account not found',
    'account event': 'Account event not found',
    'bankroll transfer': 'Bankroll transfer not found',
    'copy group': 'Copy group not found',
    'external firm': 'External firm not found',
    fee: 'Fee not found',
    'firm statement': 'Firm statement not found',
    'firm status': 'Firm status not found',
    payout: 'Payout not found',
    round: 'Round not found',
    rulebook: 'Rulebook not found',
    'rule violation': 'Rule violation not found',
    'saved scenario': 'Saved scenario not found',
    'sizing decision': 'Sizing decision not found',
    snapshot: 'Snapshot not found',
} as const;

export const storedRecordErrorMessages = {
    corruptTags: 'the stored tags are not a list of strings',
    invalid: 'Your stored {record} is not valid: {problems}. {remedy}',
    invalidLabeled:
        'Your stored {record} "{label}" is not valid: {problems}. {remedy}',
    listTooLarge:
        'More than {limit} {record} rows match; remove some {record} entries to get back under the limit',
    listTooLargeEvents:
        'More than {limit} account event rows match; narrow the date range or pick one account',
    remedyAccount:
        'Ask the site owner to repair the stored data, which loses nothing',
    remedyEvent:
        'There is nothing to do: the event is still counted, and its note and change details are left out and reported',
    remedyReenter:
        'Remove the {record} and enter it again, or contact the site owner',
    remedyRulebook: 'Save a valid rulebook or reset it to the defaults',
    unreadable: 'Your stored {record} is not valid. {remedy}',
    unreadableLabeled: 'Your stored {record} "{label}" is not valid. {remedy}',
} as const;
