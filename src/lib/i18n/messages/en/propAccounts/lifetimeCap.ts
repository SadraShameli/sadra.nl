export const lifetimeCapMessages = {
    excluded: {
        afterMovedLive:
            'not counted: {amount} from {count, plural, one {{count, number} live account} other {{count, number} live accounts}}',
        ledgerOnly:
            'not counted: {amount} from {count, plural, one {{count, number} account} other {{count, number} accounts}} without a plan',
        staleRequests:
            'not counted: {amount} requested on {count, plural, one {{count, number} archived account} other {{count, number} archived accounts}}',
        unidentified:
            'not counted: {count, plural, one {{count, number} account} other {{count, number} accounts}} with an unknown plan',
        unreadableArchived:
            'not counted: {count, plural, one {{count, number} archived account} other {{count, number} archived accounts}} that cannot be read',
    },
    grossCounted:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}} counted gross',
    maybeReached:
        'You may have reached the limit: {received} of {cap} {accounts, plural, one {on this account} other {on your {accounts, number} accounts with this plan}}, with {counted}',
    near: '{left} left of the {cap} this plan pays out in total. You received {received} {accounts, plural, one {on this account} other {on {accounts, number} accounts}}{requested, select, none {} other { and asked for {requested}}}{counted, select, none {} other {, with {counted}}}',
    nextPayoutReaches:
        'the next payout reaches it: from {request} you receive {net}',
    nextPayoutReachesAtMinimum:
        'the next payout reaches it: {request} becomes the minimum of {minimum}, of which you receive {net}',
    noFurtherPayout: 'no other payout fits',
    outcome: {
        perAccount: 'you may lose profit above it',
        pooled: 'you may lose profit above it, and the calculator counts it per account',
    },
    pool: {
        perAccount: 'the limit counts for each account',
        perUser:
            'the limit counts for all your accounts with this plan together',
        unconfirmed:
            'the firm does not say whether the limit counts per account or for all your accounts',
    },
    reached:
        'You have reached the limit: {received} of the {cap} this plan pays out {accounts, plural, one {on this account} other {on your {accounts, number} accounts}}{uncounted, select, none {} other {, without {uncounted}}}',
    requestedReach: 'the payouts you asked for reach the limit',
    staleRequests:
        '{amount} is still open on {count, plural, one {{count, number} archived account} other {{count, number} archived accounts}}. Mark it as paid or denied',
    unconfirmed: {
        movedLive:
            'the payouts of {count, plural, one {{count, number} account that went live} other {{count, number} accounts that went live}}',
        movedLiveInFull:
            'all payouts of {count, plural, one {{count, number} account that went live} other {{count, number} accounts that went live}}, also those after going live',
        undated:
            '{count, plural, one {{count, number} payout} other {{count, number} payouts}} with a wrong date',
        unresolvedPlan:
            'the payouts of {count, plural, one {{count, number} account} other {{count, number} accounts}} with an unknown plan',
    },
    warningOnly: 'this is not certain',
} as const;
