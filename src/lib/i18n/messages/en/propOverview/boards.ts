export const propOverviewBoardsMessages = {
    cushion: {
        basis: {
            eval: 'Eval',
            funded: 'Funded',
            live: 'Live',
        },
        disclosure:
            'Accounts closest to the drawdown limit come first, in each stage. “Losing trades left” is the number of losing trades in a row that ends the account, with the risks and the trades per day of your rulebook.',
        emptyDescription:
            'You see here which accounts are closest to being lost.',
        emptyTitle: 'Enter balances first',
        floor: 'Drawdown limit',
        lossesLeft: 'Losing trades left',
        lossesUnknown: 'Your rulebook has no risk per trade for this account.',
    },
    readiness: {
        disclosure:
            'What you can ask for now, and what you receive after the split.',
        emptyTitle: 'No funded accounts yet',
        enterBalancesTitle: 'Enter balances first',
        firmMinimum:
            'The minimum of the firm is {minimum}, more than your {request}.',
        live: '{count, plural, one {{accounts} is live and not in this table. You get an alert when it can pay out.} other {{accounts} are live and not in this table. You get an alert when they can pay out.}}',
        liveRulesUnknown:
            '{count, plural, one {{accounts} is live and not in this table. The live rules of this plan are not known here, so you get no alert.} other {{accounts} are live and not in this table. The live rules of these plans are not known here, so you get no alert.}}',
        liveTriggersNotChecked:
            'Check with the firm whether this payout moves the account to live.',
        netAfterSplit: 'You receive',
        newerPayouts:
            '{count, plural, one {A payout of {amount} was} other {{count, number, ::group-off} payouts of {amount} together were}} {outcome, select, paid {paid} paidOrRequested {paid or requested} other {requested}} after the last balance.',
        notFunded:
            '{count, plural, one {{count, number} account is not funded, so it has no payouts.} other {{count, number} accounts are not funded, so they have no payouts.}}',
        ready: 'Ready now',
        requested: 'You can ask for',
        unlock: 'What is still needed',
    },
} as const;
