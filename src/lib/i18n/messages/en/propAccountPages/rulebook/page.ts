export const rulebookViewMessages = {
    actions: {
        discard: 'Discard',
        save: 'Save rulebook',
        saved: 'Rulebook saved.',
        unsaved: 'Unsaved changes',
        wrongFields:
            '{count, plural, one {{count, number} field needs your attention} other {{count, number} fields need your attention}}',
    },
    dayStop: 'Stop for the day, funded',
    deviation: {
        title: 'Different from the standard rules',
        value: '<own>{value}</own>, standard {standard}',
    },
    empty: {
        example: 'E.g. {value}',
        notSet: 'Not set',
        off: 'Off',
        short: 'Empty',
    },
    eval: {
        ladderSource: 'Risk per step',
        ladderSourceHint: 'Only used with a ladder.',
        ladderSourceOption: {
            'general-derivation': 'Start small and go up',
            'mff-rapid-eod-search': 'Fixed steps, found for MFF Rapid 50K',
        },
        mode: 'How you trade evals',
        modeOption: {
            ladder: 'With a ladder',
            'max-risk': 'Largest risk the plan allows',
        },
        riskNotStored:
            'You risk the most that the plan allows and stop for the day at a profit you choose.',
    },
    hazard: {
        info: 'How often a firm moves an account to live after a payout. This is your own guess, because no firm publishes it. It counts in all calculations for accounts at that firm.',
        measured:
            'From your own accounts: {rate} ({moved, plural, one {{moved, number}} other {{moved, number}}} went live after {payouts, select, 1 {1 payout} other {{payouts} payouts}}).',
        measuredWithRecorded:
            'From your own accounts: {rate} ({moved, plural, one {{moved, number}} other {{moved, number}}} went live after {payouts, select, 1 {1 payout} other {{payouts} payouts}}, {recorded}).',
        noAccounts: 'No accounts at this firm yet.',
        notMeasured: 'Not known from your own accounts: {reason}.',
        outdatedDetail:
            'Your ledger could not be refreshed, so you cannot use these figures now.',
        outdatedTitle: 'These figures may be out of date',
        title: 'Chance to go live after a payout',
        unavailable:
            'Your ledger could not be loaded, so your own figures are missing.',
        use: 'Use {rate}%',
        useFor: 'Use {rate}% for {firm}',
    },
    import: {
        apply: 'Use these settings',
        button: 'From trading plan',
        column: {
            after: 'After',
            now: 'Now',
            setting: 'Setting',
        },
        field: {
            'eval-risk': 'Risk per eval trade',
            'funded-risk': 'Risk per funded trade',
            'funded-take-profit': 'Take profit, funded',
            'max-trades-per-window': 'Trades per window, at most',
        },
        imported: 'Filled in. Save the rulebook to keep it.',
        info: 'Takes the risk and the number of trades from “{plan}”. Nothing changes until you save.',
        missing:
            'You have no trading plan yet. Add one to use its settings here.',
        note: {
            'ignored-zero': 'Your trading plan has 0, so nothing changes.',
            'not-stored':
                'Your plan says {value}, but in the eval you risk the most that the plan of the firm allows.',
            rejected: 'Your trading plan has {value}. {problem}.',
            scaled: 'You still win {reward} per trade.',
        },
        openPlans: 'Open trading plans',
        same: 'Your rulebook has the same values as “{plan}”. There is nothing to take over.',
        title: 'Use the settings of your trading plan',
        unreadable: '“{plan}” could not be read',
        unreadableDetail: 'Open the trading plan and save it again first.',
    },
    lead: 'Your trading rules. The size advice uses these values.',
    loadFailed: 'Your rulebook could not be loaded',
    overwrite: {
        button: 'Replace with a new rulebook',
        detail: 'Your saved rulebook could not be read. When you save, this one replaces it.',
        title: 'You start with the standard rules',
    },
    payout: {
        allowBelow: 'Allow less than {minimum}',
        breaks: 'This goes against the standard rules',
        breaksDetail:
            'At least {minimum} should stay in the account after a payout.',
    },
    reset: {
        button: 'Back to standard',
        description:
            'Your own values are deleted and the standard rules apply again.',
        done: 'The standard rules apply again.',
        title: 'Back to the standard rules?',
    },
    reviewDay: 'Day of the weekly review',
    riskUnit: {
        hint: 'How risk is shown on all pages.',
        label: 'Show risk in',
        option: {
            'account-dollars': 'Dollars',
            'ev-at-stake': 'Expected value at risk',
            'fee-equivalent': 'Cost of a new attempt',
        },
    },
    samplesDescription:
        'With fewer results than this, a figure can be luck. The pages then say so.',
    section: {
        alerts: 'Alerts',
        bankroll: 'Bankroll',
        display: 'Display',
        eval: 'Evals',
        funded: 'Funded accounts',
        live: 'Live accounts',
        payouts: 'Payouts',
        plausibility: 'When a result is too good',
        review: 'Weekly review',
        samples: 'How many results you want to see',
        strategy: 'Your trades',
        targets: 'Goals',
    },
    standard: {
        own: 'Your own, standard: {standard}',
        same: 'Standard: {standard}',
        use: 'Put {label} back to {standard}',
    },
    tab: {
        alerts: 'Alerts',
        bankroll: 'Bankroll',
        basics: 'Basics',
        evals: 'Evals',
        live: 'Live',
        review: 'Review and display',
    },
    weekday: {
        friday: 'Friday',
        monday: 'Monday',
        saturday: 'Saturday',
        sunday: 'Sunday',
        thursday: 'Thursday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
    },
} as const;
