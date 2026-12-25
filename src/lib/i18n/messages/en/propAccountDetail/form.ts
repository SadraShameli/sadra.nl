export const accountDetailFormMessages = {
    addedToast: '{account} added.',
    backToAccounts: 'Prop accounts',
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
        more: 'More details',
        moreDescription: 'Copy group, round, tags and notes.',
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
        tagsExample: 'For example: morning, second attempt',
        title: 'Details',
    },
    firmsConsequence: 'Your own firms appear once they are loaded.',
    fold: {
        hide: 'Hide',
        hideNamed: 'Hide {title}',
        show: 'Show',
        showNamed: 'Show {title}',
    },
    ledgerOnly: {
        accountSizeHint: 'Any size, in whole dollars.',
        note: 'You only keep track of money here; there is no advice.',
        plan: 'Plan',
        planHint: 'The name your firm uses.',
        toggle: 'My firm or size is not in the list',
    },
    liveStart: {
        hint: 'The balance the live account started with.',
        label: 'Live balance at the start',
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
            label: 'Profit to stop at',
        },
        maxRiskPerTradeCents: {
            hint: 'Stricter than your rulebook.',
            label: 'Risk per trade, at most',
        },
        maxTradesPerDay: {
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
    personalRulesDescription:
        'Only for this account, when they are stricter than your rulebook.',
    personalRulesTitle: 'Your own limits',
    picker: {
        add: 'Add firm',
        group: {
            listed: 'Known firms',
            own: 'Your firms',
        },
        nameAndAdd: 'Enter the name of the firm and add it.',
        newFirm: 'Another firm',
        newFirmName: 'Name of the firm',
        pick: 'Choose a firm',
    },
    plan: {
        accountSize: 'Account size',
        changeStage: 'Change the stage or status under Log',
        firm: 'Firm',
        instantFunded: 'This plan has no eval.',
        lossLimit: 'Daily loss limit',
        lossLimitOption: {
            with: 'With a daily loss limit',
            without: 'Without a daily loss limit',
        },
        missingLossLimit: 'Choose with or without a daily loss limit.',
        missingPayoutKind: 'Choose a kind of payout.',
        options: 'Extra options',
        optionTakes: 'With the {option}',
        payoutKind: 'Kind of payout',
        pickOne: 'Choose',
        pickPlan: 'Choose a plan',
        pickSize: 'Choose a size',
        pickStage: 'Choose a stage',
        planAndVariant: 'Plan',
        stage: 'Stage',
        tag: {
            'call-up-only': 'By invitation',
            discontinued: 'No longer sold',
            'instant-funded': 'No eval',
        },
        title: 'Firm and plan',
        unmodeledSize: '{size} (not known here)',
    },
    readOnly: {
        archived: 'Archived',
        liveStart: 'Live balance at the start',
        title: 'You can only look at this account',
        yes: 'Yes',
    },
    save: 'Save',
    savedToast: '{account} saved.',
    snapshot: {
        check: 'Check this balance first',
        enterNow: 'Enter today’s balance now',
        hideOptional: 'Hide optional figures',
        initial: 'First balance',
        ledgerOnlyNotice:
            'You only keep track of the money here, so this balance is not checked against plan rules.',
        misfit: 'This balance does not fit the account',
        previousValue: 'On {date} this was {value}.',
        saveFailed: 'The account was saved, but its balance was not: {reason}',
        showOptional:
            '{count, plural, one {Show {count, number} optional figure} other {Show {count, number} optional figures}}',
    },
    wrongFields:
        '{count, plural, one {{count, number} field needs your attention} other {{count, number} fields need your attention}}',
} as const;
