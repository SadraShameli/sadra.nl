export const propOverviewFromStateMessages = {
    accountLost: 'Chance to lose the account before the next payout',
    accountLostFirst: 'Chance to lose it first',
    assumptionsLabel: 'How this is calculated',
    balanceFirst: 'Enter balance first',
    bothDays: '{days} ({sessions})',
    breach: 'Chance that the payout itself costs you the account',
    calendarDays: '{value} days{error, select, none {} other { ± {error}}}',
    creditBasis:
        'Counts only what you receive. The other figure also counts the payout that is still open at the end.',
    creditBasisSame:
        'Counts only what you receive. A payout that is still open at the end does not change these figures.',
    disclosure: {
        snapshot:
            'Calculated from the latest balance of each account, with your rulebook.',
        values: 'The value is what you can expect to receive from this account.',
    },
    emptyDescription: 'Calculated from the latest balance of each account.',
    emptyTitle: 'Enter balances first',
    expectedTime: 'Next payout expected in',
    gate: {
        'consistency-not-met':
            'If all profit comes on one day, the consistency rule is broken.',
        'min-trading-days-not-met':
            'You still need more trading days to pass the eval.',
    },
    gatesLabel: 'Still needed',
    milestone: {
        debited: 'Payout you ask for',
        gain: {
            eval: 'What it adds',
            funded: 'Effect of the payout on value',
        },
        gainInfo: {
            eval: 'The value once you reach the profit target, minus the value now.',
            funded: 'The value after the payout, with the money you receive, minus the value now. A minus means that waiting is worth more on average.',
        },
        label: {
            eval: 'Once you reach the profit target',
            funded: 'After the next payout, with the money you receive',
        },
        received: 'You receive',
        requestNowTransfer:
            'Asking now also counts the chance that this payout moves you to live.',
        unavailable: {
            breach: 'Not possible now: taking out {amount} would put the balance below the drawdown limit, and you would lose the account.',
            eval: 'Not calculated for the profit target: {reason}',
            funded: 'Not calculated after the next payout: {reason}',
        },
        value: '{creditFree}, or {inclusive} with the last open payout',
        valueLabel: 'Value then',
    },
    noAccountState: 'This account has no balance.',
    noRulebook: 'Your rulebook is not loaded, so nothing can be calculated.',
    notFunded: 'Not funded yet',
    ownState: '{account}: from its own balance',
    payingTrials: 'Simulations with a payout',
    resetFees: 'Reset fees before the next payout',
    sessionDays:
        '{value} trading days{error, select, none {} other { ± {error}}}',
    sessionTime: 'Next payout, in trading days',
    startBasis: 'From the balance of {date}',
    valueCreditFree: 'Value now',
    valueInclusive: 'Value now, with the last open payout',
    valueLabel: 'Value now',
    valueWithCredit: 'With the last open payout',
} as const;
