export const propOverviewLiveProximityMessages = {
    accountsLabel: 'Per account',
    allTime: 'Always',
    disclosure:
        'Shown only when the firm says after how many payouts you go live. Payouts you asked for count too.',
    firmsLabel: 'Per firm',
    firmTrigger: 'Payouts until live',
    noAccount: 'No funded accounts',
    noSource: 'Not known',
    notChecked: 'Not checked',
    noTrigger: 'Your firms have no fixed number of payouts',
    paidPayouts: 'Payouts',
    paidSince: 'Payouts since',
    perAccountTrigger: 'Payouts until live',
    quoteSource: '“{quote}” {url}, {date}',
    since: 'Since',
    singleDay:
        '{amount} profit in one day {effect, select, automatic {moves the account to live} other {can move the account to live}}{excess, select, forfeited {; you lose what is above it} other {}}',
    singleDayLabel: 'Live after one good day',
    sourceChecked: '{url}, {date}',
    unmeasured:
        '{plan} also moves to live after {amount} of payouts. That is not counted here.',
    unmodeled: {
        ledgerOnly:
            '{count, plural, one {{count, number} account without a plan is} other {{count, number} accounts without a plan are}} not counted.',
        unresolved:
            '{count, plural, one {{count, number} account with an old plan is} other {{count, number} accounts with an old plan are}} not counted.',
    },
    unverifiedTriggers:
        '{count, plural, one {{count, number} account is at a firm that does} other {{count, number} accounts are at firms that do}} not say when you go live.',
} as const;
