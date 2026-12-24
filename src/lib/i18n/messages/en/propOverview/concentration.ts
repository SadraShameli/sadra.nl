export const propOverviewConcentrationMessages = {
    basis: "A funded account counts as in profit when its account profit is above zero. Withdrawable is the room above the retained cushion{cushion, select, none {} other { of {cushion}, the larger of {rule} and the rulebook's retained cushion size, or an account's own larger personal retained cushion,}} within the plan's payout request caps and after the floor a payout would set, never the horizon credit. It ignores payout eligibility (qualifying days, the minimum profit, the payout day gate and personal request entries) and uses each account's latest snapshot, less the payouts taken out after it.",
    caveat: {
        both: '{firm}: {stale, plural, one {{stale, number} funded account has} other {{stale, number} funded accounts have}} a stale snapshot and {unreadable, plural, one {{unreadable, number} active account} other {{unreadable, number} active accounts}} could not be read from a snapshot, so its withdrawable may be out of date.',
        stale: '{firm}: {stale, plural, one {{stale, number} funded account has} other {{stale, number} funded accounts have}} a stale snapshot, so its withdrawable may be out of date.',
        unknownCushion: '{firm}: {note}.',
        unreadable:
            '{firm}: {unreadable, plural, one {{unreadable, number} active account} other {{unreadable, number} active accounts}} could not be read from a snapshot, so its withdrawable may be out of date.',
    },
    emptyTitle: 'No account at a modeled firm yet',
    inProfit: '{count} of {total}',
    inProfitHeader: 'Funded accounts in profit',
    limits: {
        both: 'The concentration alert warns at {count} funded accounts in profit at one firm and {share} of your withdrawable money at one firm.',
        count: 'The concentration alert warns at {count} funded accounts in profit at one firm.',
        off: 'The concentration alert is off: set a limit in the rulebook to be warned.',
        share: 'The concentration alert warns at {share} of your withdrawable money at one firm.',
    },
    modeledFirmsOnly: 'Only accounts at firms the engine models are counted.',
    recentPayouts:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} in the last {days} days',
    recentPayoutsHeader: 'Recent payouts',
    sinceLive:
        '{count, plural, one {{count, number} payout} other {{count, number} payouts}}, {amount} {date, select, never {in total (no move live recorded)} other {since the last move live on {date}}}',
    sinceLiveHeader: 'Since the last move live',
    whereProfitSits:
        'A firm that publishes no threshold for moving accounts live can still do so at its discretion, so this card shows where your withdrawable profit sits. A firm with a verified published trigger is tracked on the live proximity card and by the live trigger alert.',
    withdrawable: 'Withdrawable above the retained cushion',
    withdrawableShare: 'Share of your withdrawable',
} as const;
