export const accountDetailSharedMessages = {
    accountAction: {
        'enter-snapshot': 'Enter today’s balance',
        'not-modeled': 'No advice',
        'request-payout': 'Ask for a payout',
        retire: 'Stop with this account',
        'stop-for-today': 'Stop for today',
        suspended: 'No advice while suspended',
        trade: 'Trade according to your rules',
    },
    accountStatus: {
        active: 'Active',
        busted: 'Lost',
        closed: 'Closed',
        concluded: 'Finished',
        suspended: 'Suspended',
    },
    enterBalances: 'Enter balances',
    grossOnlyPayouts:
        '{count, plural, one {{count, number} payout is} other {{count, number} payouts are}} counted gross.',
    leftOut: 'Not calculated: {reason}',
    notice: {
        engagements: {
            consequence: 'Every firm counts as active until then.',
            title: 'Your firms could not be loaded',
        },
        journal: {
            consequence:
                'Until then your trades do not count for larger accounts.',
            title: 'Your journal could not be loaded',
        },
        rulebookConsequence: 'The standard rules are used until then.',
        someFailed: {
            item: '{title}: {reason}',
            title: 'Some of your data could not be loaded',
            titleWithReason: 'Some of your data could not be loaded: {reason}',
        },
        title: {
            account: 'The account could not be loaded',
            accounts: 'The accounts could not be loaded',
            'firm-payout-count':
                'The number of payouts at the firm could not be loaded',
            firms: 'Your firms could not be loaded',
            'rebuy-lag': 'The days until a rebuy could not be calculated',
            rulebook: 'Your rulebook could not be loaded',
            values: 'The values could not be calculated',
        },
        unlistedFirmsConsequence:
            'Until then your own firms show as “Other firm”.',
    },
    requestFailed: 'That did not work. Try again.',
    requirement: {
        oneOf: 'this or the other one',
        optional: 'optional',
        required: 'required',
    },
} as const;
