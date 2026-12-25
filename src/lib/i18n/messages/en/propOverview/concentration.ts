export const propOverviewConcentrationMessages = {
    basis: 'What you can take out above the cushion you keep{cushion, select, none {} other { ({cushion})}}, with your latest balances.',
    caveat: {
        both: '{firm}: {stale, plural, one {{stale, number} account has} other {{stale, number} accounts have}} an old balance and {unreadable, plural, one {{unreadable, number} account} other {{unreadable, number} accounts}} could not be read, so the amount may be out of date.',
        newBalance:
            '{firm}: {count, plural, one {{count, number} account needs a new balance and is} other {{count, number} accounts need a new balance and are}} not counted.',
        noBalance:
            '{firm}: {count, plural, one {{count, number} account has no balance yet and is} other {{count, number} accounts have no balance yet and are}} not counted.',
        stale: '{firm}: {stale, plural, one {{stale, number} account has} other {{stale, number} accounts have}} an old balance, so the amount may be out of date.',
        unknownCushion: '{firm}: {note}.',
        unreadable:
            '{firm}: {unreadable, plural, one {{unreadable, number} account} other {{unreadable, number} accounts}} could not be read, so the amount may be out of date.',
    },
    emptyTitle: 'No funded account in profit yet',
    inProfit: '{count} of {total}',
    inProfitHeader: 'Accounts in profit',
    limits: {
        both: 'You get an alert at {count} accounts in profit at one firm, or at {share} of your money at one firm.',
        count: 'You get an alert at {count} accounts in profit at one firm.',
        off: 'Set a limit in your rulebook to get an alert.',
        share: 'You get an alert at {share} of your money at one firm.',
    },
    modeledFirmsOnly: 'Accounts without a plan are not counted.',
    recentPayouts:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} in {days} days',
    recentPayoutsHeader: 'Recent payouts',
    sinceLive:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} {date, select, never {in total} other {since {date}}}',
    sinceLiveHeader: 'Since you last went live',
    whereProfitSits:
        'A firm can move you to live when you have much profit there. This shows where your money is.',
    withdrawable: 'You can take out',
    withdrawableShare: 'Part of your total',
} as const;
