export const accountDetailSharedMessages = {
    accountAction: {
        'enter-snapshot': "Enter today's balance",
        'not-modeled': 'Not modeled for this account',
        'request-payout': 'Request payout',
        retire: 'Retire this account',
        'stop-for-today': 'Stop for today',
        suspended: 'Suspended: no sizing until the account is Active again',
        trade: 'Trade at the documented rung',
    },
    accountStatus: {
        active: 'Active',
        busted: 'Busted',
        closed: 'Closed',
        concluded: 'Concluded',
        suspended: 'Suspended',
    },
    enterBalances: 'Enter balances',
    grossOnlyPayouts:
        '{count, plural, one {{count, number} paid payout has} other {{count, number} paid payouts have}} no net amount, so the gross amount is counted as received.',
    leftOut: 'Left out: {reason}',
    notice: {
        engagements: {
            consequence: 'Every firm counts as active until they load.',
            title: 'Your firm statuses could not be loaded',
        },
        journal: {
            consequence:
                'The scale gate treats your trade count as zero until it loads.',
            title: 'Your journal could not be loaded',
        },
        rulebookConsequence:
            'This page uses the default thresholds instead of yours until it loads.',
        someFailed: {
            item: '{title}: {reason}',
            title: 'Some of your data could not be loaded',
            titleWithReason: 'Some of your data could not be loaded: {reason}',
        },
        title: {
            account: 'The account could not be loaded',
            accounts: 'The accounts could not be loaded',
            'firm-payout-count': 'The firm payout count could not be loaded',
            firms: 'Your firms could not be loaded',
            'rebuy-lag': 'The rebuy lag could not be measured',
            rulebook: 'Your rulebook could not be loaded',
            values: 'Values could not be computed',
        },
        unlistedFirmsConsequence:
            'External firms show as an unlisted firm until they load.',
    },
    requestFailed: 'The request failed.',
    requirement: {
        oneOf: 'this or the alternative',
        optional: 'optional',
        required: 'required',
    },
    skeleton: {
        account: 'Loading the account',
        accountForm: 'Loading the account form',
        accountState: 'Account state',
        adherence: 'Adherence',
        deviations: 'Deviations from the skill',
        firmRoster: 'Firm roster',
        firms: 'Loading your firms',
        generic: 'Loading',
        nextRound: 'Next round',
        nextSlot: 'Loading next slot',
        notRankable: 'Not rankable',
        overview: 'Loading your overview',
        planRules: 'Plan rules',
        ranked: 'Ranked',
        review: 'Loading the weekly review',
        rounds: 'Loading your rounds',
        rulebook: 'Loading your rulebook',
        scaleGate: 'Scale gate',
        snapshotHistory: 'Snapshot history',
        yourRounds: 'Your rounds',
    },
} as const;
