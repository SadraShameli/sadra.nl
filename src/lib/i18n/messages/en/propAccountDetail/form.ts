export const accountDetailFormMessages = {
    addedToast: '{account} added.',
    backToAccounts: 'Back to accounts',
    cancel: 'Cancel',
    convention: {
        hint: 'Use the same way of counting for every balance below.',
        label: 'How your firm shows the balance',
        option: {
            nominal: 'Starts at the account size',
            'zero-based': 'Starts at $0',
        },
    },
    create: 'Add account',
    details: {
        alias: 'Name at the firm',
        aliasHint:
            'For example the last 4 digits of the account number. Never enter a password.',
        copyGroup: 'Copy group',
        copyGroupHint: 'Every account in a group must be in the same stage.',
        copyGroupNone: 'None',
        firstFundedTradeOn: 'First funded trade',
        fundedOn: 'Funded since',
        label: 'Name',
        notes: 'Notes',
        overrideBudget: 'Allow more than the budget of the round',
        overrideBudgetHint:
            'Adds the account to its round, even when the budget is used.',
        purchasedOn: 'Bought on',
        replaces: 'Replaces account',
        replacesHint: 'The lost or closed account that this one replaces.',
        replacesNone: 'None',
        round: 'Round',
        roundClosed: '{round} (closed)',
        roundHint: 'A group of accounts that you buy together with one budget.',
        roundNone: 'None',
        tags: 'Tags',
        tagsHint: 'Put commas between them.',
        title: 'Details',
    },
    firmsConsequence: 'Your own firms appear once they are loaded.',
    fixFields: 'Correct the marked fields first.',
    fixSnapshot: 'Correct the first balance first.',
    ledgerOnly: {
        accountSize: 'Account size ($)',
        accountSizeHint: 'Any size, in whole dollars.',
        locked: 'You only keep track of the money here. You can choose a plan on the account page.',
        note: 'You only keep track of money here; there is no advice.',
        plan: 'Plan',
        planHint: 'The name your firm uses.',
        statusNote:
            'Record what happens to the account under “Events” on the account page.',
        toggle: 'My firm or size is not in the list',
    },
    liveStart: {
        hint: 'The balance the live account started with.',
        label: 'Live balance at the start ($)',
    },
    noun: {
        accounts: 'your accounts',
        copyGroups: 'your copy groups',
        rounds: 'your rounds',
    },
    payoutNotice: {
        belowMinimum:
            'The minimum of the firm is {minimum}, more than your {override}, so that amount is used.',
        replaces:
            'Your {override} is used for this account instead of the amount in your rulebook.',
    },
    personalRule: {
        dailyLossLimitCents: {
            hint: 'Stricter than the limit of the firm.',
            label: 'Daily loss limit',
        },
        dailyProfitCapCents: {
            hint: 'You stop for the day at this profit.',
            label: 'Profit to stop at',
        },
        maxRiskPerTradeCents: {
            hint: 'Stricter than your rulebook.',
            label: 'Risk per trade, at most',
        },
        maxTradesPerDay: {
            hint: 'The most trades in one day.',
            label: 'Trades per day',
        },
        payoutRequestOverrideCents: {
            hint: 'Used instead of the amount in your rulebook.',
            label: 'Amount per payout',
        },
        retainedCushionCents: {
            hint: 'More than in your rulebook.',
            label: 'Cushion you keep',
        },
    },
    personalRulesTitle: 'Your own limits',
    picker: {
        add: 'Add firm',
        group: {
            listed: 'Known firms',
            own: 'Your firms',
        },
        newFirm: 'Another firm',
        newFirmPlaceholder: 'Name of the firm',
        pick: 'Choose a firm',
    },
    plan: {
        accountSize: 'Account size',
        firm: 'Firm',
        instantFunded: 'This plan has no eval.',
        noOptIns: 'This plan has no extra options.',
        options: 'Extra options',
        optionTakes: 'With the {option}',
        pickPlan: 'Choose a plan',
        planAndVariant: 'Plan',
        stage: 'Stage',
        stageAndStatus: 'Stage: {stage}, status: {status}',
        stageHint:
            'You change the stage and status under “Events” on the account page.',
        tag: {
            'call-up-only': 'By invitation',
            discontinued: 'No longer sold',
            'instant-funded': 'No eval',
        },
        title: 'Firm and plan',
        unmodeledSize: {
            'ledger-only': '{size} (money only)',
            modeled: '{size} (not known here)',
        },
    },
    readOnly: {
        archived: 'Archived',
        liveStart: 'Live balance at the start',
        title: 'You can only look at this account',
        yes: 'Yes',
    },
    save: 'Save changes',
    savedToast: '{account} saved.',
    snapshot: {
        check: 'Check this balance first',
        enterNow: 'Enter today’s balance now',
        initial: 'First balance',
        ledgerOnlyNotice:
            'You only keep track of the money here, so this balance is not checked against plan rules.',
        misfit: 'This balance does not fit the account',
        saveFailed: 'The account was saved, but its balance was not: {reason}',
    },
} as const;
