export const rulebookViewMessages = {
    actions: {
        discard: 'Discard changes',
        save: 'Save rulebook',
        saved: 'Rulebook saved',
        unsaved: 'Unsaved changes',
    },
    custom: 'custom',
    dayStop: 'Funded day stop',
    deviation: {
        backInLine: 'Back in line with the skill: {sources}.',
        evalRisk:
            'Eval risk is not a rulebook value: {rule} sizes evals to the maximum allowed by the constraints.',
        fixFields:
            'Fix the highlighted fields to see how this rulebook differs from the skill.',
        headlineAfter: 'Headline label preview after the import: “{label}”.',
        headlinePreview: 'Headline label preview: “{label}”.',
        matches: 'Matches the skill',
        new: 'New deviations from the skill: {sources}.',
        title: 'Deviations from the skill',
    },
    eval: {
        ladderSource: 'Ladder fractions',
        ladderSourceHint: 'Ladder mode only.',
        ladderSourceOption: {
            'general-derivation':
                'General derivation: first rung of the cushion, then escalate',
            'mff-rapid-eod-search':
                'From the MFF Rapid EOD 50K search, extrapolated to this plan',
        },
        mode: 'Eval mode',
        modeInfo: 'Source: {sources}. Default {mode}.',
        modeOption: {
            ladder: 'Ladder of rungs',
            'max-risk': 'Max risk per trade, daily cap 2x risk',
        },
        riskNotStored:
            'Eval risk is not stored: {rule} sizes evals to the maximum allowed by the constraints, paired with a daily profit cap.',
    },
    fixFieldsFirst: 'Fix the highlighted fields first',
    hazard: {
        hint: 'Chance per paid payout that this firm moves the account to live.',
        info: "Your estimate of the chance, per paid payout, that a firm moves a funded account to live. No firm publishes this number. A rate entered for a firm is applied to every simulation built from your rulebook for that firm's accounts: the advisor's account value runs, the payout planner and its withdrawal-size table, the overview projections and next-payout figures, retire comparisons, risk candidates and copy-group runs. Only the advisor's run note states it beside its figures; the other surfaces apply it without repeating it. A firm with no rate is priced with none. The portfolio timeline does not price transfers, and the calculator takes its own single hazard in its advanced settings.",
        measured:
            'Measured: {rate} per paid payout ({moved} sent live in {payouts} paid payouts), from your own ledger. History, not a firm rule.',
        measuredWithRecorded:
            'Measured: {rate} per paid payout ({moved} sent live in {payouts} paid payouts, {recorded}), from your own ledger. History, not a firm rule.',
        notMeasured: 'Not measured: {reason}',
        outdatedDetail:
            'Your ledger could not be refreshed. The rates below come from the version loaded earlier, so they cannot be filled in until it loads again.',
        outdatedTitle: 'The measured rates may be out of date',
        title: 'Live transfer (your assumption, not a firm rule)',
        unavailable:
            'Measured rates unavailable: your ledger could not be loaded, so no measured rate is suggested.',
        use: 'Use {rate}%',
        useFor: 'Use {rate}% for {firm}',
    },
    import: {
        apply: 'Apply to the form',
        cancel: 'Cancel',
        change: {
            applied:
                '{field}: {from} becomes {to} from the trading plan ({rule})',
            'ignored-zero':
                '{field}: ignored, the trading plan leaves it at 0; the rulebook keeps {current}',
            'not-stored':
                '{field} {value} ignored: {rule} sizes evals to the maximum allowed by the constraints, so the rulebook stores no eval risk',
            rejected:
                'rejected: {field} {value} from the trading plan is not a valid rulebook value ({problem}); the rulebook keeps {current}',
            scaled: '{field}: {from} becomes {to}, so the funded reward stays at {reward} ({rule})',
            unchanged: '{field}: {value} already matches the rulebook',
        },
        field: {
            'eval-risk': 'Eval risk per trade',
            'funded-risk': 'Funded risk per trade',
            'funded-take-profit': 'Funded take profit',
            'max-trades-per-window': 'Max trades per window',
        },
        hidePreview: 'Hide import preview',
        imported: 'Imported into the form. Save to keep it.',
        info: 'Maps the funded risk and the max trades per window of “{plan}” onto this rulebook. The funded take profit scales with the risk, so the funded reward multiple stays the same. Nothing is saved until you save.',
        missing:
            'You have no trading plan yet. <link>Create one on your profile</link> to import its risk settings.',
        outcome: {
            applied: 'will change',
            'ignored-zero': 'ignored',
            'not-stored': 'not stored',
            rejected: 'rejected',
            scaled: 'will change',
            unchanged: 'same',
        },
        preview: 'Preview import',
        region: 'Import preview',
        rule: {
            'Hard Rule 3': 'Hard Rule 3',
            'Hard Rule 5': 'Hard Rule 5',
            'Hard Rule 6': 'Hard Rule 6',
        },
        title: 'Import from your trade checklist',
        unreadable: '“{plan}” could not be read',
        unreadableDetail:
            'Its saved settings do not pass validation, so nothing is imported. Open and save it on your profile first.',
    },
    lead: 'The documented rules the sizing suggester will use as its headline. Every value that differs from the skill is listed, with a preview of the custom rule label that headline will carry.',
    loadFailed: 'The rulebook could not be loaded',
    metaDescription:
        'Your documented sizing and payout rules, and every place they differ from the skill.',
    metaTitle: 'Rulebook',
    overwrite: {
        button: 'Overwrite with a new rulebook',
        detail: 'Your stored rulebook could not be read. Saving replaces your stored rulebook with this one.',
        title: 'Starting from the skill defaults',
    },
    payout: {
        allowBelow: 'Allow a retained cushion below {rule}',
        breaks: 'This breaks {rule}',
        breaksDetail:
            'Never withdraw below {minimum} of remaining cushion: that is {rule}. With the override on, a lower retained cushion is saved and listed as a deviation from {rule}.',
    },
    reset: {
        button: 'Reset to skill defaults',
        confirm: 'Reset',
        description:
            'This deletes your saved rulebook. Every value goes back to the skill defaults, so the rulebook no longer differs from the skill.',
        done: 'Rulebook reset to the skill defaults',
        title: 'Reset the rulebook?',
    },
    reviewDay: 'Weekly review day',
    riskUnit: {
        hint: 'The unit risk is shown in across the tools.',
        info: 'Your setting, not a skill rule, default {unit}.',
        label: 'Show risk as',
        option: {
            'account-dollars': 'Account dollars',
            'ev-at-stake': 'EV at stake',
            'fee-equivalent': 'Fee equivalent (retry fees)',
        },
    },
    section: {
        alerts: 'Alerts',
        bankroll: 'Bankroll and scaling',
        display: 'Display',
        eval: 'Eval sizing',
        funded: 'Funded sizing',
        live: 'Live sizing',
        payouts: 'Payouts',
        plausibility: 'Plausibility',
        review: 'Review',
        samples: 'Samples',
        strategy: 'Strategy',
        targets: 'Targets',
    },
    setting: {
        default: 'Your setting, not a skill rule, default {value}.',
        optional: 'Your setting, not a skill rule. Empty means not set.',
        source: 'Source: {source}.',
        sourceDefault: 'Source: {source}, default {value}.',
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
