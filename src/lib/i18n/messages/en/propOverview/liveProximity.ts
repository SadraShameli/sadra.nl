export const propOverviewLiveProximityMessages = {
    accountsLabel: 'Payouts toward a per-account live trigger',
    allTime: 'all time',
    disclosure:
        'Distances to going live come only from a trigger a firm source confirms. A firm whose triggers are unverified or in conflict shows unverified, never a number. Paid payouts are the larger of the ledger paid count and the payouts taken on the latest snapshot, the same count the alerts use, and requested payouts are added, so a payout that is requested but not yet paid already lowers payouts left. A count that cannot be read, such as one with a malformed payout date, shows not checked, never zero. A firm-wide count covers every account you hold at the firm and starts after your latest move live. Accounts held by others in a household are not tracked.',
    firmsLabel: 'Payouts toward a firm-wide live trigger',
    firmTrigger: 'Firm-wide trigger',
    noAccount: 'No open funded account to measure',
    noSource: 'No confirmed source',
    notChecked: 'Not checked',
    noTrigger: 'No live trigger to count down',
    paidPayouts: 'Paid payouts',
    paidSince: 'Paid payouts since',
    perAccountTrigger: 'Per-account trigger',
    quoteSource: '"{quote}" {url}, checked {date}',
    since: 'Since',
    singleDay:
        '{amount} of profit in one day {effect, select, automatic {moves the account live automatically} other {can move the account live, which the firm does not apply automatically}}{excess, select, forfeited {; the excess is forfeited} other {}}',
    singleDayLabel: 'Single-day live triggers',
    sourceChecked: '{url}, checked {date}',
    unmeasured:
        '{plan} has a verified cumulative payout trigger of {amount} that this card does not measure.',
    unmodeled: {
        ledgerOnly:
            '{count, plural, one {{count, number} funded ledger-only account has no modeled plan, so its distance to going live is} other {{count, number} funded ledger-only accounts have no modeled plan, so their distance to going live is}} not measured.',
        unresolved:
            '{count, plural, one {{count, number} funded account has a plan that is no longer modeled, so its distance to going live is} other {{count, number} funded accounts have plans that are no longer modeled, so their distance to going live is}} not measured.',
    },
    unverifiedTriggers:
        '{count, plural, one {{count, number} funded account is at a firm whose live triggers are unverified, so its} other {{count, number} funded accounts are at firms whose live triggers are unverified, so their}} distance to going live is not shown.',
} as const;
