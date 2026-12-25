export const propOverviewAlertsMessages = {
    about: 'How this is checked',
    action: {
        account: 'Open account',
        accounts: 'Show accounts',
        balance: 'Enter balance',
        bankroll: 'Show bankroll',
        caps: 'Show limits',
        concentration: 'Show profit per firm',
        copyGroups: 'Open copy groups',
        edit: 'Edit account',
        firms: 'Open firms',
        ledger: 'Open ledger',
        rounds: 'Open rounds',
        rulebook: 'Open rulebook',
        rules: 'Show the rules',
    },
    decisionsFailed:
        'The alert for too much risk before a payout could not be checked: your {sources} could not be loaded.',
    decisionsPending:
        'The alert for too much risk before a payout appears once your decisions are loaded.',
    disclosure: {
        'gross-used-for-missing-net':
            'Payouts without a net amount are counted gross.',
        'live-triggers-not-checked':
            'Going live is not checked for every firm.',
        'no-holiday-calendar': 'Holidays count as trading days.',
        'session-limit-approximated-as-calendar-days':
            'The alert for days without a trade can come a few days early.',
        'thirty-day-billing-cycle':
            'Monthly fees are expected every 30 days from the day you bought the account.',
    },
    emptyTitle: 'No alerts',
    failed: 'The alerts could not be checked: your {sources} could not be loaded.',
    historyFailed:
        'Some alerts could not be checked: your {sources} could not be loaded.',
    historyPending: 'Some alerts appear once your ledger is loaded.',
    severity: {
        critical: 'Urgent',
        info: 'Remark',
        warning: 'Warning',
    },
    showAll: 'Show all {count} alerts',
    showFewer: 'Show fewer',
    staleBalance:
        'An eval or live account needs the balance of the last trading day, a funded account one of the last days.',
} as const;
