export const propOverviewAlertsMessages = {
    decisionsFailed:
        'The alert for risk above the documented rung on a payout-ready account could not be checked because your {sources} could not be loaded.',
    decisionsPending:
        'The alert for risk above the documented rung on a payout-ready account is not yet available because your sizing decisions are still loading.',
    detail: 'Detail',
    disclosure: {
        'gross-used-for-missing-net':
            'Payouts without a net amount are counted at their gross amount.',
        'live-triggers-not-checked':
            'The live trigger count since the last live account is not checked here.',
        'no-holiday-calendar':
            'Trading sessions count every weekday; exchange holidays are not known.',
        'session-limit-approximated-as-calendar-days':
            'The inactivity limit is checked in calendar days since the last trade; the engine counts the same limit in trading sessions, so this warning can come early.',
        'thirty-day-billing-cycle':
            'Subscriptions are assumed to renew every 30 days from the purchase date.',
    },
    emptyTitle: 'No alerts right now',
    failed: 'Alerts could not be checked because your {sources} could not be loaded.',
    historyFailed:
        'Alerts that depend on account history could not be checked because your {sources} could not be loaded.',
    historyPending:
        'Alerts that depend on account history are not yet available because your ledger is still loading.',
    search: 'Search accounts',
    severityCount: {
        critical: '{count, plural, other {{count, number} critical}}',
        info: '{count, plural, other {{count, number} info}}',
        warning: '{count, plural, other {{count, number} warning}}',
    },
} as const;
