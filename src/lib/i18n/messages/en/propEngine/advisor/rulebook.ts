export const propEngineAdvisorRulebookMessages = {
    customRule: 'your custom rule (differs from {sources})',
    documentedRule: 'your documented rule',
    minRetainedCushion:
        'the standard minimum cushion of {amount} kept after a payout',
    ruleSource: {
        'General derivation for any plan': 'the general sizing derivation',
        'Hard Rule 1': 'your exit rule (take profit or stop only)',
        'Hard Rule 2': 'your standard minimum cushion',
        'Hard Rule 3': 'your eval sizing rule',
        'Hard Rule 4': 'your daily profit cap rule',
        'Hard Rule 5': 'your fixed funded risk',
        'Hard Rule 6': 'your one-trade-per-window rule',
        'Hard Rule 7': 'your stay-funded rule',
        'Hard Rule 8': 'your funded monthly-net goal',
        'HIS NUMBERS': 'your tested edge',
        'Live account (NOT replaceable)': 'your live account sizing',
        'PAYOUT SIZING': 'your payout sizing',
        'Reassessment cadence': 'your reassessment cadence',
        'THE OPTIMAL EVAL LADDER': 'your evaluation ladder',
    },
} as const;
