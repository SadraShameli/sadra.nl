export const rulebookViewMessages = {
    actions: {
        discard: 'Discard',
        save: 'Save rulebook',
        saved: 'Rulebook saved.',
        unsaved: 'Unsaved changes',
    },
    custom: 'your own',
    dayStop: 'Stop for the day, funded',
    deviation: {
        backInLine: 'The same as the standard rules again: {sources}.',
        evalRisk:
            'In the eval you risk the most that the plan allows ({rule}), so there is no amount to fill in.',
        fixFields: 'Correct the marked fields to see what differs.',
        headlineAfter: 'Title above your advice after the import: “{label}”.',
        headlinePreview: 'Title above your advice: “{label}”.',
        matches: 'The same as the standard rules',
        new: 'Now different from the standard rules: {sources}.',
        title: 'Different from the standard rules',
    },
    eval: {
        ladderSource: 'Risk per step',
        ladderSourceHint: 'Only used with a ladder.',
        ladderSourceOption: {
            'general-derivation': 'Start small and go up',
            'mff-rapid-eod-search': 'Fixed steps, found for MFF Rapid 50K',
        },
        mode: 'How you trade evals',
        modeInfo: 'Source: {sources}. Standard: {mode}.',
        modeOption: {
            ladder: 'With a ladder',
            'max-risk': 'Largest risk the plan allows',
        },
        riskNotStored:
            'You risk the most that the plan allows ({rule}) and stop for the day at a profit you choose.',
    },
    fixFieldsFirst: 'Correct the marked fields first.',
    hazard: {
        hint: 'How often this firm moves an account to live after a payout.',
        info: 'Your own guess; no firm publishes this. It counts in all calculations for accounts at that firm.',
        measured:
            'From your own accounts: {rate} ({moved} went live after {payouts, select, 1 {1 payout} other {{payouts} payouts}}).',
        measuredWithRecorded:
            'From your own accounts: {rate} ({moved} went live after {payouts, select, 1 {1 payout} other {{payouts} payouts}}, {recorded}).',
        notMeasured: 'Not known from your own accounts: {reason}',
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
        cancel: 'Cancel',
        change: {
            applied: '{field}: {from} becomes {to} ({rule})',
            'ignored-zero':
                '{field}: stays {current}, because your trading plan has 0',
            'not-stored':
                '{field} {value}: not used, because in the eval you risk the most that the plan allows ({rule})',
            rejected:
                '{field}: stays {current}, because {value} cannot be used ({problem})',
            scaled: '{field}: {from} becomes {to}, so you still win {reward} ({rule})',
            unchanged: '{field}: already {value}',
        },
        field: {
            'eval-risk': 'Risk per eval trade',
            'funded-risk': 'Risk per funded trade',
            'funded-take-profit': 'Take profit, funded',
            'max-trades-per-window': 'Trades per window, at most',
        },
        hidePreview: 'Hide the changes',
        imported: 'Filled in. Save the rulebook to keep it.',
        info: 'Takes the risk and the number of trades from “{plan}”. Nothing changes until you save.',
        missing:
            'You have no trading plan yet. <link>Add a trading plan</link> to use its settings here.',
        outcome: {
            applied: 'Changes',
            'ignored-zero': 'Stays',
            'not-stored': 'Not used',
            rejected: 'Not possible',
            scaled: 'Changes',
            unchanged: 'The same',
        },
        preview: 'Show the changes',
        region: 'Changes',
        rule: {
            'Hard Rule 3': 'standard rule 3',
            'Hard Rule 5': 'standard rule 5',
            'Hard Rule 6': 'standard rule 6',
        },
        title: 'Take over from your trading plan',
        unreadable: '“{plan}” could not be read',
        unreadableDetail: 'Open the trading plan and save it again first.',
    },
    lead: 'Your trading rules. The size advice uses these values.',
    loadFailed: 'Your rulebook could not be loaded',
    metaDescription: 'Your trading rules. The size advice uses these values.',
    metaTitle: 'Rulebook',
    overwrite: {
        button: 'Replace with a new rulebook',
        detail: 'Your saved rulebook could not be read. When you save, this one replaces it.',
        title: 'You start with the standard rules',
    },
    payout: {
        allowBelow: 'Allow less cushion than {rule}',
        breaks: 'This goes against {rule}',
        breaksDetail:
            'At least {minimum} should stay in the account ({rule}). It is listed as different from {rule}.',
    },
    reset: {
        button: 'Back to the standard rules',
        confirm: 'Back to standard',
        description:
            'Your own values are deleted and the standard rules apply again.',
        done: 'The standard rules apply again.',
        title: 'Back to the standard rules?',
    },
    reviewDay: 'Day of the weekly review',
    riskUnit: {
        hint: 'How risk is shown on all pages.',
        info: 'Your own choice. Standard: {unit}.',
        label: 'Show risk in',
        option: {
            'account-dollars': 'Dollars',
            'ev-at-stake': 'Expected value at risk',
            'fee-equivalent': 'Cost of a new attempt',
        },
    },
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
    setting: {
        default: 'Your own choice. Standard: {value}.',
        optional: 'Your own choice. Empty means that it is not used.',
        source: 'Source: {source}.',
        sourceDefault: 'Source: {source}. Standard: {value}.',
    },
    title: 'Rulebook',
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
