export const roundsPageMessages = {
    addAccount: 'Add account',
    bankrollConsequence:
        'Option B uses the budget of option A until your bankroll is loaded.',
    bankrollLoadFailed: 'Your bankroll could not be loaded',
    byFirm: {
        columns: {
            closed: 'Closed',
            firm: 'Firm',
            meanMultiple: 'Average return so far',
            rounds: 'Rounds',
            sharePositive: 'Rounds with profit',
        },
        info: 'Only closed rounds count, each with its return so far. Accounts in a closed round can still be active and pay out later.',
        sharePositive: '{share} of {sampleSize}',
        sharePositiveWithInterval:
            '{share} of {sampleSize} (between {lower} and {upper})',
        spread: '{worst} to {best}',
        title: 'Rounds by firm',
        withoutFirm:
            '{rounds, select, 1 {1 round} other {{rounds} rounds}} without a firm, not in this table',
    },
    close: {
        action: 'Close round',
        closed: '{name} closed.',
        date: 'End date',
        description:
            'Its accounts stay in it. You cannot add accounts or open it again.',
        title: 'Close “{name}”?',
        tooEarly: 'Choose {date} or later, the round starts on that day.',
    },
    delete: {
        deleted: '{name} deleted.',
        description:
            '{count, plural, =0 {The round has no accounts.} one {Its account stays, but is no longer in a round.} other {Its {accounts} accounts stay, but are no longer in a round.}} You cannot undo this.',
        title: 'Delete “{name}”?',
    },
    form: {
        accounts: 'Accounts',
        accountsClosed:
            'This round is closed. You can take accounts out, but not add any.',
        accountsHint:
            'Accounts that are already in another round are not listed.',
        add: 'Add round',
        budget: 'Budget',
        chooseFirm: 'Choose a firm',
        couldNotSave: 'Could not save',
        created: '{name} added.',
        edit: 'Edit round',
        firm: 'Firm',
        name: 'Name',
        noAccounts: 'No accounts to choose from.',
        openedOn: 'Start date',
        overrideBudget: 'Allow more than the budget',
        overrideBudgetHint:
            'The budget is used up. Turn this on to add accounts anyway.',
        purchasedOn: 'Bought on {date}',
        save: 'Save',
        saved: '{name} saved.',
    },
    lead: 'A round is a group of accounts that you buy together with one budget.',
    loadFailed: 'Your rounds could not be loaded',
    missing: {
        closedRound: 'No closed round at this firm has a result yet.',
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
            '{count, plural, one {One account has} other {Some accounts have}} no plan, or one that no longer exists, and {count, plural, one {is} other {are}} left out: {accounts}.',
        medianMonthlyNet: 'Net per month',
        noRecommendation:
            'No recommendation: the option you are ready for does not make money.',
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
        budgetSpent: '{spent}, no budget',
        chanceBasis:
            '{count, plural, one {{attempts} attempt} other {{attempts} attempts}}',
        chanceBasisWithEstimate:
            '{count, plural, one {{attempts} attempt} other {{attempts} attempts}}, quick estimate {estimate}',
        chanceKnown:
            'The chance of a loss comes from {draws} draws from your own ended attempts.',
        chanceMissing: 'Chance of a loss not known yet: {reason}.',
        closedOn: 'Closed {date}',
        columns: {
            budget: 'Spent',
            chance: 'Chance of a loss',
            inProgress: 'Active',
            label: 'Name',
            net: 'Net',
            payouts: 'Payouts',
            started: 'Started',
            status: 'Status',
            toDateMultiple: 'Return so far',
        },
        cycleDays: '{count, plural, one {{days} day} other {{days} days}}',
        emptyDescription:
            'Put accounts that you buy together in a round to see what they cost and bring in.',
        emptyTitle: 'No rounds yet',
        emptyWithoutAccounts:
            'Add your first account. After that you can group accounts that you bought together.',
        endedMultiple: 'Ended {multiple}',
        inDays: 'in {days}',
        infoCycle:
            'The days below a return run from the first fee to the last payout of a closed round.',
        infoReturn:
            'Return so far: payouts for every dollar spent, so 1× means that you got your money back. “Ended” counts only the accounts that are lost or closed.',
        table: 'Rounds',
        title: 'Your rounds',
    },
    suggestions: {
        accept: 'Add this round',
        description:
            'You bought these accounts together, but they are not in a round.',
        purchasedBetween:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} bought {range}',
        purchasedOn:
            '{accounts, select, 1 {1 account} other {{accounts} accounts}} bought on {date}',
        title: 'Suggestions',
    },
} as const;
