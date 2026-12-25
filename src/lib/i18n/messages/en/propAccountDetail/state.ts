export const accountDetailStateMessages = {
    afterPayout: 'After your payout of {amount}',
    alerts: {
        notChecked: {
            dayLoss:
                'A large loss in a day is only checked on “Prop accounts”.',
            decisions:
                'Too much risk before a payout is only checked on “Prop accounts”.',
            withdrawableDrop:
                'Losing a payout that was ready is only checked on “Prop accounts”.',
        },
    },
    allAccounts: 'Prop accounts',
    asOf: 'On {date}',
    bust: {
        empty: 'Nothing recorded about this.',
        kind: {
            structural: 'A rule was broken',
            unknown: 'Not known',
            'within-plan': 'You followed the plan and still lost',
        },
    },
    consistency: {
        broken: 'Consistency rule broken',
        evaluated:
            'Your best day is {bestDay}, your total profit {total}. The rule: {rule}.',
        met: 'Consistency rule met',
        notEvaluated: 'Fill in your best day to check the rule of {rule}.',
    },
    cushion: 'Cushion',
    dashboardName: 'Name at the firm: {alias}',
    enterBalance: 'Enter balance',
    firmCountConsequence:
        'Your cushion is not shown, because the payouts at this firm are not known.',
    floor: 'Drawdown limit',
    history: {
        asOf: 'Date',
        balance: 'Balance',
        balanceHistory: 'Balances',
        deleted: 'Balance deleted.',
        deleteDescription: 'The balance is deleted for good.',
        deleteTitle: 'Delete the balance of {amount} on {date}?',
        empty: 'No balances yet',
        highestEod: 'Highest closing balance',
        period: {
            all: 'Everything',
            label: 'Period',
            stage: 'This stage',
        },
        row: 'the balance of {date}',
        tradingDays: 'Trading days',
    },
    live: {
        approximation:
            'These are the general live rules of the firm, not those of exactly this plan.',
        contractLimit: 'Contract limit',
        dailyLossLimit: 'Daily loss limit',
        drawdown: 'Drawdown',
        drawdownValue: '{amount} {kind}',
        micros: '{count} micros',
        minimumPayout: 'Smallest payout',
        minis: '{count} minis',
        no: 'No',
        notModeled: 'The live rules of this plan are not known.',
        ofCushion: '{share} of the cushion',
        payoutShare: 'Your share of a payout',
        pending: 'Enter a live balance to see the live rules.',
        requiresLock: 'Payout only once the drawdown is fixed',
        riskPerTrade: 'Risk per trade',
        yes: 'Yes',
    },
    locked: 'Does not move any more',
    moneyOnly: {
        detail: 'The rules of this account are not known here, so there is no advice. Payouts and costs do count.',
        title: 'You only keep track of the money',
    },
    nearLimit: 'Only {amount} left before you lose this account',
    noFirmAccount:
        'No account of this firm was found, so the number of payouts is unknown.',
    notLocked: 'Still moves up with your balance',
    notSaved: 'Not saved',
    performance: {
        incomparable: {
            'funded-reset':
                'The account was reset after the previous balance, so they cannot be compared.',
            'live-not-modeled': 'The live rules of this plan are not known.',
            'no-previous-snapshot':
                'There is no earlier balance to compare with yet.',
            'stage-change':
                'The stage changed after the previous balance, so they cannot be compared.',
        },
        since: '{profit} since the previous balance{pace, select, none {} other { ({pace} per trading day over {days})}}{payouts, select, none {} other {, with {payouts} of payouts}}.',
    },
    planPayout: {
        button: 'Plan a payout',
        refusal: {
            'early-withdrawal':
                'The payout planner does not know the early withdrawal of this account.',
            'funded-reset':
                'The payout planner does not know the funded reset of this account.',
            'not-funded': 'The payout planner only works for funded accounts.',
            'unreadable-rules':
                'Your own limits for this account cannot be read.',
        },
    },
    planRules: {
        checkedOn: 'Checked with the firm on {date}.',
        current: '{title}, counts now',
        eval: 'Eval',
        funded: 'Funded',
        name: '{firm} {plan}',
        openItems:
            '{count, plural, one {{count, number} thing is not certain} other {{count, number} things are not certain}}',
        optionsTaken: 'Extra options',
        unavailable:
            'The rules cannot be shown, because the plan was not found.',
        unknown:
            'The rules of this account are not known. Choose a plan to see them.',
    },
    refreshFailed: 'The account could not be refreshed',
    replacement: {
        measuredLag: 'Days until a new account on this plan: {days} (from {n})',
        missing: 'This account replaces an account that no longer exists.',
        rebuyLagFailed:
            '{reason} Correct the date that is in the alerts on “Prop accounts”.',
        replacedBy: 'Replaced by <accounts></accounts>',
        replaces: 'Replaces <account>{name}</account>',
    },
    roomNotKnown:
        'The live rules of this plan are not known, so the limit is not known.',
    rulebookConsequence:
        'Your cushion is not shown until your rulebook is loaded.',
    section: {
        alerts: 'Alerts',
        events: 'Events',
        fees: 'Fees',
        livePreview: 'When you go live',
        liveRules: 'Live rules',
        payouts: 'Payouts',
        planRules: 'Plan rules',
        replacement: 'Replaced accounts',
        simulate: 'Start this plan from day one',
        snapshots: 'Balances',
        valueAndPayout: 'Value and next payout',
        violations: 'Violations',
    },
    simulate: {
        button: 'Open in simulator',
        flag: {
            'eval-sizing-approximated-by-ladder':
                'The simulator uses the ladder instead of the largest risk from your rulebook.',
            'funded-risk-unsized':
                'Without an instrument and a stop, risks are not rounded to whole contracts.',
        },
        freshStart:
            'The simulator starts with a new account, not with your current balance.',
        lag: '{days} trading days until a new account, from {samples} of your own.',
        rulebookFailed: 'Your rulebook could not be loaded: {reason}',
        withMeasuredLag: 'Open with your own waiting days',
    },
    snapshotForm: {
        add: 'Add balance',
        added: 'Balance of {date} added.',
        carriedOver:
            'The figures already filled in come from your balance of {date}. Change what is different now.',
        edit: 'Edit balance',
        save: 'Save',
        saved: 'Balance of {date} saved.',
    },
    storedRecord: {
        fee: {
            description: 'Delete the fee and add it again.',
            title: 'Delete this fee?',
            trigger: 'Delete fee',
        },
        payout: {
            description: 'Delete the payout and add it again.',
            title: 'Delete this payout?',
            trigger: 'Delete payout',
        },
        remove: 'Delete',
        snapshot: {
            description: 'Delete the balance and add it again.',
            title: 'Delete this balance?',
            trigger: 'Delete balance',
        },
        title: 'Something in this account is wrong',
    },
    tab: {
        balances: 'Balances',
        log: 'Log',
        money: 'Money',
        outlook: 'Outlook',
        rules: 'Rules',
        today: 'Today',
    },
    unlistedFirm:
        'Until your own firms are loaded, this one shows as “Other firm”.',
    upgrade: {
        balancesFirst:
            'First delete the balances of this account; a plan needs other figures with them.',
        change: 'This changes {change}.',
        confirm: 'Yes, change this',
        done: '{account} now has a plan.',
        intro: 'Choose a plan to get advice. Costs, payouts and events stay.',
        submit: 'Choose plan',
        title: 'Choose a plan',
    },
    valueStrip: 'Your account now',
} as const;
