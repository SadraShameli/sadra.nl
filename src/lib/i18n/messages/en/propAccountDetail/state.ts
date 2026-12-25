export const accountDetailStateMessages = {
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
    allAccounts: 'All accounts',
    asOf: 'On {date}',
    bust: {
        empty: 'Nothing recorded about this.',
        kind: {
            structural: 'A rule was broken',
            unknown: 'Not known',
            'within-plan': 'You followed the plan and still lost',
        },
        title: 'Why the account was lost',
    },
    consistency: {
        evaluated:
            'Your best day is {bestDay} of {total} profit; the rule is {rule}{violated, select, yes {, which is broken} other {}}{note, select, none {} other { ({note})}}.',
        noRule: 'This stage has no consistency rule.',
        notEvaluated: 'Fill in your best day to check the rule of {rule}.',
    },
    cushion: 'Cushion',
    dashboardName: '{plan}, at the firm {alias}',
    empty: {
        description: 'You then see how much you may still lose.',
        title: 'Enter a balance first',
    },
    firmCountConsequence:
        'Your cushion is not shown, because the payouts at this firm are not known.',
    floor: 'Drawdown limit',
    history: {
        asOf: 'Date',
        balance: 'Balance',
        balanceHistory: 'Balances',
        deleted: 'Balance deleted.',
        deleteDescription: 'The balance is deleted for good.',
        deleteTitle: 'Delete this balance?',
        empty: 'No balances yet',
        event: 'Event',
        highestEod: 'Highest at the end of a day',
        latest: 'Latest balance <strong>{balance}</strong> on {date}{highest, select, none {} other {, highest {highest}}}{days, select, none {} other {, {days} trading days}}',
        lifecycleEvents: 'Events',
        row: 'the balance of {date}',
        tradingDays: 'Trading days',
    },
    ledgerOnlyPlan: {
        accountSize: 'Account size',
        note: 'You only keep track of the money here, so there is no advice.',
        plan: 'Plan',
        tracking: 'What you keep track of',
    },
    live: {
        approximation:
            'These are the general live rules of the firm, not those of exactly this plan.',
        contractLimit: 'Contract limit',
        cushionPercent: 'Part of the cushion per trade',
        dailyLossLimit: 'Daily loss limit',
        drawdown: 'Drawdown',
        drawdownValue: '{amount} {kind}',
        micros: '{count} micros',
        minimumPayout: 'Smallest payout',
        minis: '{count} minis',
        no: 'No',
        noRule: 'The firm has no such rule for this plan.',
        notModeled: 'The live rules of this plan are not known',
        payoutShare: 'Your share of a payout',
        pending: 'Enter a live balance to see the live rules',
        requiresLock: 'Payout only once the drawdown is fixed',
        yes: 'Yes',
    },
    liveNotModeled: 'The live rules of this plan are not known.',
    lock: 'Drawdown limit stays put',
    locked: 'Yes',
    noFirmAccount:
        'No account of this firm was found, so the number of payouts is unknown.',
    notLocked: 'Not yet',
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
            'payout-after-snapshot':
                'Enter a new balance first, because you had a payout.',
            'unreadable-rules':
                'Your own limits for this account cannot be read.',
        },
    },
    planRules: {
        all: '{count, plural, one {All {count, number} rules} other {All {count, number} rules}}',
        beforeLive:
            'These rules applied before the account went live. The rules that apply now are under “Live rules”.',
        name: '{firm} {plan}',
        none: 'None',
        optionsTaken: 'Extra options',
        unavailable:
            'The rules cannot be shown, because the plan was not found.',
    },
    refreshFailed: 'The account could not be refreshed',
    replacement: {
        empty: 'This account replaces no other account',
        measuredLag: 'Days until a new account on this plan: {days} (from {n})',
        missing: 'This account replaces an account that no longer exists.',
        rebuyLagFailed:
            '{reason} Correct the date that is in the alerts on “Prop accounts”.',
        replacedBy: 'Replaced by <accounts></accounts>',
        replaces: 'Replaces <account>{name}</account>',
    },
    rulebookConsequence:
        'Your cushion is not shown until your rulebook is loaded.',
    section: {
        accountState: 'Cushion and drawdown',
        alerts: 'Alerts',
        events: 'Events',
        fees: 'Fees',
        livePreview: 'When you go live',
        liveRules: 'Live rules',
        payouts: 'Payouts',
        performance: 'Since the previous balance',
        planRules: 'Plan rules',
        replacement: 'Replaced accounts',
        simulate: 'Simulate this plan',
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
            'The simulator starts with a new account, not with your current balance',
        lag: '{days} trading days until a new account, from {samples} of your own.',
        live: 'The simulator does not work for live accounts.',
        rulebookFailed: 'Your rulebook could not be loaded: {reason}',
        rulebookPending: 'Your rulebook is still loading.',
        withMeasuredLag:
            'Open in simulator with your own days until a new account',
    },
    snapshotForm: {
        add: 'Add balance',
        added: 'Balance of {date} added.',
        title: 'Add balance',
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
    unlistedFirm:
        'Until your own firms are loaded, this one shows as “Other firm”.',
    upgrade: {
        change: 'This changes {change}.',
        confirm: 'Yes, change this',
        done: '{account} now has a plan.',
        intro: 'Choose a plan to get advice. Costs, payouts and events stay.',
        submit: 'Choose plan',
        title: 'Choose a plan',
    },
    valueStrip: 'Value and what to do now',
} as const;
