export const roundsPageMessages = {
    bankrollConsequence:
        'Option B uses the budget of option A until your bankroll is loaded.',
    bankrollLoadFailed: 'Your bankroll could not be loaded',
    byFirm: {
        columns: {
            closed: 'Closed',
            firm: 'Firm',
            maxMultiple: 'Best return so far',
            meanMultiple: 'Average return so far',
            minMultiple: 'Worst return so far',
            rounds: 'Rounds',
            sample: 'Results',
            sharePositive: 'Rounds with profit',
        },
        info: 'Only closed rounds count, each with its return so far. Accounts in a closed round can still be active and pay out later.',
        sharePositive: '{share} of {sampleSize}',
        sharePositiveWithInterval:
            '{share} of {sampleSize} (between {lower} and {upper})',
        title: 'Rounds by firm',
        withoutFirm:
            '{rounds, select, 1 {1 round} other {{rounds} rounds}} without a firm, not in this table',
    },
    form: {
        assignFailed:
            'The round was added, but one account could not be put in it: {reason}',
        budget: 'Budget (optional)',
        budgetHint: 'Leave it empty if you have no budget.',
        chooseFirm: 'Choose a firm',
        couldNotSave: 'Could not save',
        created: '{label} added.',
        firm: 'Firm',
        label: 'Name',
        name: 'Add round',
        openedOn: 'Start date',
        submit: 'Add round',
        title: 'Add round',
    },
    lead: 'A round is a group of accounts that you buy together with one budget.',
    loadFailed: 'Your rounds could not be loaded',
    metaDescription:
        'A round is a group of accounts that you buy together with one budget.',
    metaTitle: 'Rounds',
    missing: {
        closedRound: 'No closed round at this firm has a result yet.',
        cycle: 'No payout in this round yet.',
        endedAccount: 'No account of this round has ended yet.',
        spend: 'Nothing was spent in this round.',
    },
    nextRound: {
        basis: 'After {round} ({plan}), with a win rate of {winRate} and {rr}:1.',
        basisWithPassRate:
            'After {round} ({plan}), with a win rate of {winRate} and {rr}:1. You passed {passRate} of {attempts}.',
        budget: 'Budget',
        computeFailed: 'The next round could not be calculated',
        endedAttempts: 'Your own attempts on this plan: {sample}.',
        leftOut:
            '{count, plural, one {One account has} other {Some accounts have}} another plan and {count, plural, one {is} other {are}} left out: {accounts}.',
        medianMonthlyNet: 'Net per month',
        optionA: 'Option A: the same budget again',
        optionB: 'Option B: the budget and your payouts',
        pathRuin: 'Chance that the money runs out',
        rebuyLagAssumed:
            'A lost account is replaced the same day, because you have not replaced one on this plan yet.',
        rebuyLagMeasured:
            'Days until a new account: {days}, from {samples} of your own.',
        recommended: 'Recommended',
        roundNetNegative: 'Chance of a loss',
        scaleGateNotMet: 'Not ready for larger accounts',
        thresholdsNotSet: 'Not filled in',
        title: 'Next round',
    },
    rounds: {
        budgetOf: '{spent} of {budget}',
        budgetSpent: '{spent} spent, no budget',
        closedForm: 'Quick estimate: {chance}',
        columns: {
            budget: 'Budget',
            cycle: 'Cycle',
            firm: 'Firm',
            inProgress: 'Active accounts',
            label: 'Name',
            likeThisNetNegative: 'Chance of a loss',
            net: 'Net',
            payouts: 'Payouts',
            realizedMultiple: 'Return of ended accounts',
            status: 'Status',
            toDateMultiple: 'Return so far',
        },
        cycleDays: '{count, plural, one {{days} day} other {{days} days}}',
        emptyDescription: 'Add a round, or use a suggestion.',
        emptyTitle: 'No rounds yet',
        inProgress: '{accounts} active',
        likeThis:
            '{chance} ({count, plural, one {{attempts} attempt} other {{attempts} attempts}}, {resamples} draws)',
        noneInProgress: 'None',
        table: 'Rounds',
        title: 'Your rounds',
    },
    suggestions: {
        description:
            'You bought these accounts together, but they are not in a round.',
        prefill: 'Add this round',
        purchasedBetween:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} bought {range}',
        purchasedOn:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} bought on {date}',
        title: 'Suggestions',
    },
    title: 'Rounds',
} as const;
