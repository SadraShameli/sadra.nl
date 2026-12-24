export const accountDetailStateMessages = {
    alerts: {
        loading: 'Loading the alerts',
        notChecked: {
            dayLoss:
                'The alert for a large day loss is not checked here because your fees and bankroll deposits and withdrawals are not loaded on this page.',
            decisions:
                'The alert for risk above the documented rung on a payout-ready account is not checked here because your sizing decisions are not loaded on this page.',
            withdrawableDrop:
                'The alert for a fall in the withdrawable amount of a payout-ready account is not checked here because your account history is not loaded on this page.',
        },
    },
    allAccounts: 'All accounts',
    asOf: 'As of {date}',
    bust: {
        empty: 'No supporting evidence recorded.',
        kind: {
            structural:
                'Structural: a rule was broken, not a drawdown reached while trading within the plan',
            unknown: 'Unknown: not enough recorded evidence to tell',
            'within-plan':
                'Within plan: the documented rules were followed and the drawdown was reached anyway',
        },
        title: 'Bust diagnosis',
    },
    computingHeader: 'Computing the value and next action',
    consistency: {
        evaluated:
            'Best day {bestDay} of {total} total profit against {rule}{violated, select, yes {, violated} other {}}{note, select, none {} other { ({note})}}.',
        noRule: 'This stage carries no consistency rule.',
        notEvaluated:
            'not evaluated: no best day is recorded yet against {rule}.',
    },
    cushion: 'Cushion',
    dashboardName: '{plan}, dashboard name {alias}',
    empty: {
        description:
            'The floor, lock and cushion are reconstructed from the latest balance.',
        title: 'Enter a balance to see the account state',
    },
    firmCountConsequence:
        'The account state is not shown, because it counts the payouts the whole firm has paid or requested toward a firm-wide live trigger.',
    floor: 'Floor',
    history: {
        asOf: 'As of',
        balance: 'Balance',
        balanceHistory: 'Balance history',
        deleted: 'Snapshot deleted',
        deleteDescription: 'This permanently removes the balance snapshot.',
        deleteTitle: 'Delete this snapshot?',
        empty: 'No balances recorded yet',
        event: 'Event',
        highestEod: 'Highest end of day',
        latest: 'Latest balance <strong>{balance}</strong> as of {date}{highest, select, none {} other {, highest end-of-day balance {highest}}}{days, select, none {} other {, {days} trading days}}',
        lifecycleEvents: 'Lifecycle events',
        row: 'the snapshot of {date}',
        tradingDays: 'Trading days',
    },
    ledgerOnlyPlan: {
        accountSize: 'Account size',
        note: 'This plan is not modeled, so the engine never values this account: it shows no plan rules, projections or sizing advice here. Its fees and payouts still count in every cash, firm and funnel figure. Upgrade it to a modeled plan once its plan is modeled.',
        plan: 'Plan',
        tracking: 'Tracking',
    },
    live: {
        approximation:
            'Only a firm-level live model exists for this plan, so these rules are an approximation.',
        contractLimit: 'Contract limit',
        cushionPercent: 'Cushion percent',
        dailyLossLimit: 'Daily loss limit',
        drawdown: 'Drawdown',
        drawdownValue: '{amount} {kind}',
        micros: '{count} micros',
        minimumPayout: 'Minimum payout request',
        minis: '{count} minis',
        no: 'no',
        noRule: 'No such rule is documented for the live stage of this plan.',
        notModeled: 'No live stage is modeled for this plan',
        pending: 'Enter a live balance to see the live rules',
        requiresLock: 'Requires lock for withdrawal',
        yes: 'yes',
    },
    liveNotModeled:
        'No live stage is modeled for this plan, so the floor and lock are not reconstructed.',
    loading: 'Loading the account state',
    lock: 'Lock',
    locked: 'locked',
    noFirmAccount:
        'The accounts list holds no account of this firm, so its payout count could not be computed.',
    notLocked: 'not locked',
    performance: {
        incomparable: {
            'funded-reset':
                'A funded reset happened since the previous snapshot, so the change is not comparable.',
            'live-not-modeled':
                'No live stage is modeled for this plan, so the change since the previous snapshot cannot be shown.',
            'no-previous-snapshot':
                'There is no previous snapshot to compare against yet.',
            'stage-change':
                'The account changed stage since the previous snapshot, so the change is not comparable.',
        },
        since: '{profit} since the previous snapshot{pace, select, none {} other { ({pace} per trading day over {days})}}{payouts, select, none {} other {, including {payouts} in payouts taken out of the balance}}.',
    },
    planPayout: {
        button: 'Plan a payout for this account',
        refusal: {
            'early-withdrawal':
                'The payout planner cannot take over this account, because it does not know the one-time early withdrawal you chose.',
            'funded-reset':
                'The payout planner cannot take over this account, because it does not know the funded reset you chose.',
            'not-funded':
                'The payout planner only takes over a funded account that is not live.',
            'payout-after-snapshot':
                'The payout planner can take over this account after a new snapshot, because a payout left after the last one.',
            'unreadable-rules':
                'The payout planner cannot take over this account, because its personal rules could not be read and your own cushion and limits would be missing.',
        },
    },
    planRules: {
        all: '{count, plural, one {All {count, number} plan rules} other {All {count, number} plan rules}}',
        name: '{firm} {plan}',
        none: 'None',
        optionsTaken: 'Rule options taken',
        unavailable:
            'The plan rules cannot be shown because the stored plan cannot be resolved.',
    },
    refreshFailed: 'The account could not be refreshed',
    replacement: {
        empty: 'Not part of a replacement chain',
        measuredLag:
            'Measured rebuy lag on this plan: {days} sessions (n = {n})',
        missing: 'This account replaces an account that no longer exists.',
        rebuyLagFailed:
            'The rebuy lag could not be measured: {reason} Fix the stored date listed in the alerts on the accounts overview.',
        replacedBy: 'Replaced by <accounts></accounts>',
        replaces: 'Replaces <account>{name}</account>',
    },
    rulebookConsequence:
        "The account state is not shown, because a live account is sized from your rulebook's live cushion percent.",
    section: {
        alerts: 'Alerts',
        events: 'Events',
        fees: 'Fees',
        livePreview: 'Live transition preview',
        liveRules: 'Live rules',
        payouts: 'Payouts',
        performance: 'Performance',
        replacement: 'Replacement chain',
        simulate: 'Simulate this account',
        snapshots: 'Snapshot history',
        valueAndPayout: 'Value and next payout from this state',
        violations: 'Violations',
    },
    simulate: {
        button: 'Simulate this account',
        flag: {
            'eval-sizing-approximated-by-ladder':
                'Your rulebook sizes the eval at the maximum risk, which the simulator link cannot carry. The link approximates it with the documented ladder at a fresh start.',
            'funded-risk-unsized':
                'No instrument and stop are set, so the simulator runs the funded risk as a flat dollar amount without whole contracts.',
        },
        freshStart:
            'Fresh start: the simulator runs this plan from day one with your rulebook, not from the current balance of this account',
        lag: 'Rebuy lag of {days} trading days, measured from {samples} of your replacements on this plan.',
        live: 'The simulator cannot start from a live account.',
        rulebookFailed:
            'Your rulebook could not be loaded, so the simulator link cannot be built: {reason}',
        rulebookPending:
            'Your rulebook has not loaded, so the simulator link is not ready yet.',
        withMeasuredLag: "Open in the simulator with this plan's measured lag",
    },
    snapshotForm: {
        add: 'Add snapshot',
        added: 'Snapshot of {date} added',
        title: 'Add a snapshot',
    },
    storedRecord: {
        fee: {
            description:
                'This permanently removes the stored fee so you can enter it again.',
            title: 'Remove this fee?',
            trigger: 'Remove the fee',
        },
        payout: {
            description:
                'This permanently removes the stored payout so you can enter it again.',
            title: 'Remove this payout?',
            trigger: 'Remove the payout',
        },
        remove: 'Remove',
        snapshot: {
            description:
                'This permanently removes the stored snapshot so you can enter it again.',
            title: 'Remove this snapshot?',
            trigger: 'Remove the snapshot',
        },
        title: 'A stored record needs your attention',
    },
    unlistedFirm:
        'This account shows it as an unlisted firm until your firms load.',
    upgrade: {
        change: 'This changes {change}.',
        confirm: 'I confirm this change',
        done: '{account} now follows a modeled plan',
        intro: 'Once its firm and size are modeled, pick the plan. The account keeps its fees, payouts and events, its plan name is replaced by the plan, and its stage must be one the plan offers.',
        submit: 'Upgrade',
        title: 'Upgrade to a modeled plan',
    },
    valueStrip: 'Value and next action',
} as const;
