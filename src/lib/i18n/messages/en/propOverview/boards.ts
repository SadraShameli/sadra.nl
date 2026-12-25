export const propOverviewBoardsMessages = {
    cushion: {
        basis: {
            eval: 'Eval',
            funded: 'Funded',
            live: 'Live',
        },
        disclosure:
            'Accounts closest to the drawdown limit come first, in each stage. The figure shows how many losses the account survives.',
        emptyDescription:
            'You see here which accounts are closest to being lost.',
        emptyTitle: 'Enter balances first',
        floor: 'Drawdown limit',
        rank: 'Place',
        ratio: '{ratio} × {amount} {basis, select, eval {(eval drawdown)} funded {(funded risk)} live {(cushion for live)} other {(your own risk per trade)}}',
        ratioHeader: 'Losses it survives',
    },
    readiness: {
        blocked: 'Not yet',
        disclosure:
            'What you can ask for now, and what you receive after the split.',
        eligible: 'Ready',
        emptyTitle: 'No funded accounts yet',
        enterBalancesTitle: 'Enter balances first',
        firmMinimum:
            'The minimum of the firm is {minimum}, more than your {request}.',
        liveTriggersNotChecked:
            'Check with the firm whether this payout moves the account to live.',
        netAfterSplit: 'You receive',
        newerPayouts:
            '{count, plural, one {A payout of {amount} was} other {{count, number, ::group-off} payouts of {amount} together were}} {outcome, select, paid {paid} paidOrRequested {paid or requested} other {requested}} after the last balance.',
        notFunded:
            '{count, plural, one {{count, number} account is not funded, so it has no payouts.} other {{count, number} accounts are not funded, so they have no payouts.}}',
        ready: 'Ready now',
        requested: 'You can ask for',
        status: 'Status',
        unlock: 'What is still needed',
    },
} as const;
