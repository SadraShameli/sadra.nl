export const propOverviewSetupMessages = {
    action: {
        'budget-set': 'Add a deposit',
        'costs-entered': 'Add fees',
        'expected-value-computed': 'See expected net',
        'firm-rules-verified': 'Check the rules',
        'stages-captured': 'Enter balances',
    },
    counting: 'Counting the steps done',
    detail: {
        budgetMissing:
            'Add a bankroll deposit or set a bankroll limit in the rulebook.',
        costsMissing:
            'No purchase or activation fee recorded yet for these accounts.',
        expectedValueFailed: 'The expected net could not be computed: {error}',
        expectedValueMissing: 'No expected net yet for these plans.',
        expectedValuePending:
            'Computed once the engine has answered, and not counted in the done total until then.',
        firmsMissing: 'No verification date yet for these firms.',
        firmsVerified: 'Verified: {firms}',
        firmVerifiedOn: '{firm} on {date}',
        stagesMissing: 'Enter the current balance for these accounts.',
    },
    finish: 'Finish the setup',
    lastBalance: 'Last balance {date}',
    noBalance: 'No balance yet',
    progress: '{done} of {total} steps done',
    progressLabel: 'Setup progress',
    status: {
        done: 'Done',
        failed: 'The engine failed',
        missing: 'Missing',
        'not-applicable': 'Add an account first',
        'not-checked': 'Waiting for the engine',
    },
    step: {
        'budget-set': 'Budget set',
        'costs-entered': 'Costs entered',
        'expected-value-computed': 'Expected value computed',
        'firm-rules-verified': 'Firm rules verified',
        'stages-captured': 'Stages captured',
    },
    table: {
        allFirms: 'All firms',
        allPlans: 'All plans',
        allStages: 'All stages',
        balance: 'Balance',
        purchased: 'Purchased',
        search: 'Search accounts',
    },
} as const;
