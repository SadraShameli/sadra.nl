export const accountDetailFormMessages = {
    addedToast: '{account} added',
    backToAccounts: 'Back to accounts',
    cancel: 'Cancel',
    convention: {
        hint: 'How the firm dashboard shows this account’s balance. Enter every balance below the same way.',
        label: 'Dashboard balance',
        option: {
            nominal: 'Nominal: the dashboard starts at the account size',
            'zero-based': 'Zero-based: the dashboard starts at $0',
        },
    },
    create: 'Add account',
    details: {
        alias: 'Alias',
        aliasHint:
            'A non-secret hint to recognize the account, such as the last 4 characters of its number. Never paste credentials, passwords or API keys here.',
        copyGroup: 'Copy group',
        copyGroupHint: 'Every account in a group must be in the same stage.',
        copyGroupNone: 'None (traded on its own)',
        firstFundedTradeOn: 'First funded trade on',
        fundedOn: 'Funded on',
        label: 'Label',
        notes: 'Notes',
        overrideBudget: 'Override the round budget',
        overrideBudgetHint:
            'Adds this account to its round even if the round has already spent its budget.',
        purchasedOn: 'Purchased on',
        replaces: 'Replaces account',
        replacesHint: 'The busted or closed account this one replaces, if any.',
        replacesNone: 'None',
        round: 'Round',
        roundClosed: '{round} (closed)',
        roundHint:
            "Groups this account's spend and payouts against a round budget. Only your own open rounds accept new members.",
        roundNone: 'None (not in a round)',
        tags: 'Tags',
        tagsHint: 'Separate tags with commas.',
        title: 'Details',
    },
    firmsConsequence:
        'You can still add an account at a listed firm; a firm you added will not show in the picker until this loads.',
    fixFields: 'Fix the highlighted fields before saving',
    fixSnapshot: 'Fix the initial snapshot before saving',
    ledgerOnly: {
        accountSize: 'Account size ($)',
        accountSizeHint: 'Any size, in whole dollars, as the firm sold it.',
        locked: 'This account is ledger only. Upgrade it from its account page once its plan is modeled.',
        note: 'The engine never values a ledger-only account. It counts in your spend, payouts, firm and funnel figures, but gets no sizing advice, no plan-rule alerts and no copy group. Upgrade it to a modeled plan once its plan is modeled.',
        plan: 'Plan',
        planHint: 'The plan name as the firm shows it.',
        statusNote:
            'Record a bust, a closure or the end of the account in its Events section on the account page; a funded reset needs a modeled plan.',
        toggle: 'Firm not listed or size not modeled',
    },
    liveStart: {
        hint: 'The balance the live account started with or was moved over with.',
        label: 'Live start balance ($)',
    },
    loading: 'Loading the account',
    noun: {
        accounts: 'your accounts',
        copyGroups: 'your copy groups',
        rounds: 'your rounds',
    },
    payoutNotice: {
        belowMinimum:
            'The firm minimum {minimum} is above your {override}, so every request uses the firm minimum instead.',
        replaces:
            'Your payout request of {override} replaces the rulebook size for this account. It is not a tighter cap: a different payout size changes both survival and income, so check it against the payout-size results before you rely on it.',
    },
    personalRule: {
        dailyLossLimitCents: {
            hint: 'Your own daily loss limit, tighter than the firm’s.',
            label: 'Daily loss limit',
        },
        dailyProfitCapCents: {
            hint: 'Stop trading for the day once this profit is reached.',
            label: 'Daily profit cap',
        },
        maxRiskPerTradeCents: {
            hint: 'Your own cap on the dollar risk of one trade. Only ever tightens the documented rule.',
            label: 'Max risk per trade',
        },
        maxTradesPerDay: {
            hint: 'At most this many trades in one day.',
            label: 'Trades per day',
        },
        payoutRequestOverrideCents: {
            hint: 'Replaces the rulebook payout size for this account. The firm minimum still applies.',
            label: 'Payout request size',
        },
        retainedCushionCents: {
            hint: 'Cushion you keep above the floor after any payout. Only a larger value than the rulebook tightens it.',
            label: 'Retained cushion',
        },
    },
    personalRulesTitle: 'Personal stricter rules',
    picker: {
        add: 'Add firm',
        group: {
            listed: 'Listed firms',
            own: 'Your firms',
        },
        newFirm: 'Firm not in the list',
        newFirmPlaceholder: 'Name of the firm',
        pick: 'Pick the firm',
    },
    plan: {
        accountSize: 'Account size',
        firm: 'Firm',
        instantFunded:
            'This plan is instant funded, so it has no evaluation stage.',
        noOptIns: 'This plan offers no opt-in options.',
        options: 'Plan options',
        optionTakes: 'Takes the {option}',
        pickPlan: 'Pick a plan',
        planAndVariant: 'Plan and variant',
        stage: 'Stage',
        stageAndStatus: 'Stage: {stage}, status: {status}',
        stageHint:
            'Stage and status change through lifecycle events on the account page, not here.',
        tag: {
            'call-up-only': 'call-up only',
            discontinued: 'no longer sold',
            'instant-funded': 'instant funded',
        },
        title: 'Firm and plan',
        unmodeledSize: {
            'ledger-only': '{size} (ledger only)',
            modeled: '{size} (not modeled)',
        },
    },
    readOnly: {
        archived: 'Archived',
        liveStart: 'Live start balance',
        title: 'This account is read-only',
        yes: 'Yes',
    },
    save: 'Save changes',
    savedToast: '{account} saved',
    snapshot: {
        check: 'Check this snapshot before saving',
        enterNow: 'Enter today’s balance now',
        initial: 'Initial snapshot',
        ledgerOnlyNotice:
            'This account is ledger-only, so no plan plausibility check runs on this snapshot: it is stored as you enter it. A modeled plan needs fields a ledger-only snapshot cannot hold, such as trading days, so remove its snapshots before you upgrade it to a modeled plan.',
        misfit: 'This snapshot does not fit the account',
        saveFailed: 'The account was saved, but its snapshot was not: {reason}',
    },
} as const;
