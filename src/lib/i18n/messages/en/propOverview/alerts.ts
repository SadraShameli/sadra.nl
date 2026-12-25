export const propOverviewAlertsMessages = {
    decisionsFailed:
        'The alert for too much risk before a payout could not be checked: your {sources} could not be loaded.',
    decisionsPending:
        'The alert for too much risk before a payout appears once your decisions are loaded.',
    detail: 'What is going on',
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
    search: 'Search accounts',
    severityCount: {
        critical: '{count, plural, other {{count, number} urgent}}',
        info: '{count, plural, one {{count, number} remark} other {{count, number} remarks}}',
        warning:
            '{count, plural, one {{count, number} warning} other {{count, number} warnings}}',
    },
} as const;
