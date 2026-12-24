export const lifetimeCapMessages = {
    excluded: {
        afterMovedLive:
            'not counting {amount} paid on {count, plural, one {{count, number} account} other {{count, number} accounts}} after moving live, since the cap only counts sim-funded payouts',
        ledgerOnly:
            'not counting {amount} paid on {count, plural, one {{count, number} ledger-only account} other {{count, number} ledger-only accounts}} at this firm that may belong to this plan',
        staleRequests:
            'not counting {amount} requested on {count, plural, one {{count, number} archived account} other {{count, number} archived accounts}} and never marked paid or denied',
        unidentified:
            'not counting {count, plural, one {{count, number} account} other {{count, number} accounts}} at this firm whose plan could not be identified',
        unreadableArchived:
            'not counting {count, plural, one {{count, number} archived account} other {{count, number} archived accounts}} whose stored data could not be read',
    },
    grossCounted:
        '{count, plural, one {{count, number} paid payout} other {{count, number} paid payouts}} at gross because no net amount is recorded',
    maybeReached:
        "{received} of the plan's {cap} lifetime payout cap received {accounts, plural, one {on this account} other {across your {accounts, number} accounts on this plan}}, counting {counted}, so the cap may already be reached",
    near: "{received} of the plan's {cap} lifetime payout cap received {accounts, plural, one {on this account} other {across your {accounts, number} accounts on this plan}}{requested, select, none {} other {, plus {requested} requested and not yet paid}}{counted, select, none {} other {, counting {counted}}}, {left} left",
    nextPayoutReaches:
        'the next payout would reach the cap: your rulebook request of {request} pays {net} after the split (the default threshold is one next payout)',
    nextPayoutReachesAtMinimum:
        "the next payout would reach the cap: your rulebook request of {request}, raised to the plan's {minimum} minimum, pays {net} after the split (the default threshold is one next payout)",
    noFurtherPayout: 'no further payout fits under the cap',
    outcome: {
        perAccount:
            "the engine treats the cap as a hard stop, and profit beyond it can be forfeited (check the firm's rules for this plan)",
        pooled: "profit beyond the cap can be forfeited (check the firm's rules for this plan), and the calculator's projections apply the cap to one account at a time, so they do not stop at this pooled total",
    },
    pool: {
        perAccount:
            'the cap applies to each account on its own, so no other account is counted',
        perUser:
            'the firm states this cap per user; this alert assumes that means your accounts on this plan only, since the source does not say whether other plans at the firm count, so it pools your funded, moved-live and archived accounts on this plan; other plans and ledger-only accounts are not counted, and an account at a size the calculator does not model can only be tracked as ledger-only',
        unconfirmed:
            "the firm's source does not say whether this cap applies per account or per user, so this alert counts this account only, and your other accounts on this plan may count toward the cap too",
    },
    reached:
        "{received} of the plan's {cap} lifetime payout cap received {accounts, plural, one {on this account} other {across your {accounts, number} accounts on this plan}}{uncounted, select, none {} other {, not counting {uncounted}}}",
    requestedReach: 'the requested payouts reach the cap',
    staleRequests:
        '{amount} requested on {count, plural, one {{count, number} archived account} other {{count, number} archived accounts}} on this plan was never marked paid or denied; mark it paid or denied to keep the lifetime cap total accurate',
    unconfirmed: {
        movedLive:
            'the payouts of {count, plural, one {{count, number} account that moved live} other {{count, number} accounts that moved live}}',
        movedLiveInFull:
            'the payouts of {count, plural, one {{count, number} account that moved live} other {{count, number} accounts that moved live}}, which may include live payouts the cap does not count, because the alert does not know when each account moved live',
        undated:
            '{count, plural, one {{count, number} paid payout} other {{count, number} paid payouts}} with an invalid stored date',
        unresolvedPlan:
            'the payouts of {count, plural, one {{count, number} account} other {{count, number} accounts}} on this plan whose stored plan could not be resolved',
    },
    warningOnly:
        'payouts the alert cannot confirm can raise this warning but never a critical alert',
} as const;
