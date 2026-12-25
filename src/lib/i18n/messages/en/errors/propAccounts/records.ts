export const quotaErrorMessages = {
    accounts: 'You can keep at most {limit, number} accounts',
    'bankroll-transfers':
        'You can keep at most {limit, number} deposits and withdrawals',
    'copy-groups': 'You can keep at most {limit, number} copy groups',
    decisions: 'You can keep at most {limit, number} risk decisions',
    events: 'You can keep at most {limit, number} events',
    'external-firms': 'You can keep at most {limit, number} firms of your own',
    fees: 'You can keep at most {limit, number} fees',
    'firm-engagements':
        'You can keep at most {limit, number} statuses of firms',
    'firm-statements': 'You can keep at most {limit, number} totals of firms',
    payouts: 'You can keep at most {limit, number} payouts',
    rounds: 'You can keep at most {limit, number} rounds',
    scenarios: 'You can keep at most {limit, number} scenarios',
    snapshots: 'You can keep at most {limit, number} balances',
    violations: 'You can keep at most {limit, number} rule violations',
} as const;

export const recordErrorMessages = {
    account: 'account',
    'account event': 'event',
    'bankroll transfer': 'deposit or withdrawal',
    'copy group': 'copy group',
    'external firm': 'firm',
    fee: 'fee',
    'firm statement': 'total of a firm',
    'firm status': 'status of a firm',
    payout: 'payout',
    round: 'round',
    rulebook: 'rulebook',
    'rule violation': 'rule violation',
    'saved scenario': 'scenario',
    'sizing decision': 'risk decision',
    snapshot: 'balance',
} as const;

export const recordNotFoundErrorMessages = {
    account: 'This account was not found. Reload the page.',
    'account event': 'This event was not found. Reload the page.',
    'bankroll transfer':
        'This deposit or withdrawal was not found. Reload the page.',
    'copy group': 'This copy group was not found. Reload the page.',
    'external firm': 'This firm was not found. Reload the page.',
    fee: 'This fee was not found. Reload the page.',
    'firm statement': 'This total of a firm was not found. Reload the page.',
    'firm status': 'This status of a firm was not found. Reload the page.',
    payout: 'This payout was not found. Reload the page.',
    round: 'This round was not found. Reload the page.',
    rulebook: 'This rulebook was not found. Reload the page.',
    'rule violation': 'This rule violation was not found. Reload the page.',
    'saved scenario': 'This scenario was not found. Reload the page.',
    'sizing decision': 'This risk decision was not found. Reload the page.',
    snapshot: 'This balance was not found. Reload the page.',
} as const;

export const storedRecordErrorMessages = {
    corruptTags: 'the tags cannot be read',
    invalid: 'Your saved data ({record}) is not right: {problems}. {remedy}',
    invalidLabeled:
        'Your saved data ({record} “{label}”) is not right: {problems}. {remedy}',
    listTooLarge:
        'There are more than {limit, number} items to show ({record}). Delete some of them',
    listTooLargeEvents:
        'There are more than {limit, number} events. Choose a shorter period or one account',
    remedyAccount: 'Send me a message to repair it; nothing gets lost',
    remedyEvent:
        'You do not have to do anything: the event still counts, only its note and details are not shown',
    remedyReenter:
        'Delete it ({record}) and enter it again, or send me a message',
    remedyRulebook: 'Save the rulebook again or go back to the standard rules',
    unreadable: 'Your saved data ({record}) cannot be read. {remedy}',
    unreadableLabeled:
        'Your saved data ({record} “{label}”) cannot be read. {remedy}',
} as const;
