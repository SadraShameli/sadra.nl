export const accountDetailRecordsMessages = {
    adviceFromOldData: {
        account:
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest account. Accepting a size is off until the refresh works.',
        'account events':
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest account events. Accepting a size is off until the refresh works.',
        'accounts list':
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest accounts list. Accepting a size is off until the refresh works.',
        'firm payouts':
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest firm payouts. Accepting a size is off until the refresh works.',
        'ledger events':
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest ledger events. Accepting a size is off until the refresh works.',
        payouts:
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest payouts. Accepting a size is off until the refresh works.',
        rulebook:
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest rulebook. Accepting a size is off until the refresh works.',
        snapshots:
            '{message} The advice below was computed from the last data that loaded, so its figures may not reflect your latest snapshots. Accepting a size is off until the refresh works.',
    },
    decisionLogFailed: 'The decision log could not be loaded',
    loadFailed: {
        account: 'The account could not be loaded',
        'account events': 'The account events could not be loaded',
        accounts: 'The accounts could not be loaded',
        'accounts list': 'The accounts list could not be loaded',
        balances: 'The balances could not be loaded',
        'deposits and withdrawals':
            'The deposits and withdrawals could not be loaded',
        fees: 'The fees could not be loaded',
        'firm payouts': 'The firm payouts could not be loaded',
        'firm statements': 'The firm statements could not be loaded',
        'ledger events': 'The ledger events could not be loaded',
        payouts: 'The payouts could not be loaded',
        rulebook: 'The rulebook could not be loaded',
        'rule violations': 'The rule violations could not be loaded',
        snapshots: 'The snapshots could not be loaded',
    },
    loadFailedWithReason: {
        'accounts list': 'The accounts list could not be loaded: {reason}',
        'firm payouts': 'The firm payouts could not be loaded: {reason}',
        'ledger events': 'The ledger events could not be loaded: {reason}',
    },
    loading: {
        'account events': 'Loading the account events',
        accounts: 'Loading the accounts',
        balances: 'Loading the balances',
        'deposits and withdrawals': 'Loading the deposits and withdrawals',
        fees: 'Loading the fees',
        'firm statements': 'Loading the firm statements',
        payouts: 'Loading the payouts',
        'rule violations': 'Loading the rule violations',
    },
    refreshFailed: {
        account: 'The account could not be refreshed',
        'account events': 'The account events could not be refreshed',
        accounts: 'The accounts could not be refreshed',
        'accounts list': 'The accounts list could not be refreshed',
        balances: 'The balances could not be refreshed',
        'deposits and withdrawals':
            'The deposits and withdrawals could not be refreshed',
        fees: 'The fees could not be refreshed',
        'firm payouts': 'The firm payouts could not be refreshed',
        'firm statements': 'The firm statements could not be refreshed',
        'ledger events': 'The ledger events could not be refreshed',
        payouts: 'The payouts could not be refreshed',
        rulebook: 'The rulebook could not be refreshed',
        'rule violations': 'The rule violations could not be refreshed',
        snapshots: 'The snapshots could not be refreshed',
    },
} as const;
