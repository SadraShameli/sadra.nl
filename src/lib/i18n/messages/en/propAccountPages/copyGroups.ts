export const copyGroupsPageMessages = {
    accountsLoadFailed: 'Your accounts could not be loaded',
    addAccount: 'Add account',
    archived: 'Archived',
    create: {
        created: '{name} added.',
        submit: 'Add copy group',
    },
    delete: {
        button: 'Delete {name}',
        confirm: 'Delete',
        deleted: '{name} deleted.',
        description:
            '{count, plural, =0 {The group is empty.} one {Its {members} account stays.} other {Its {members} accounts stay.}} Only the group is deleted.',
        title: 'Delete “{name}”?',
    },
    emptyDescription:
        'Add a group for the accounts that your trade copier trades together.',
    emptyTitle: 'No copy groups yet',
    emptyWithoutAccounts:
        'Add your accounts first. Then you can put the ones that trade together in a group.',
    lead: 'Accounts that take the same trades through a trade copier.',
    loadFailed: 'Your copy groups could not be loaded',
    members: {
        account: 'Account',
        addAccountToGroup: 'Add {account} to a group',
        addAccountToNewGroup: 'Add copy group with {account}',
        addTo: 'Add account to {group}',
        addToGroup: 'Add to a group',
        addToNewGroup: 'Add copy group with this account',
        choose: 'Choose an account',
        chooseGroup: 'Choose a group',
        group: 'Group',
        inactive: 'Inactive or archived accounts',
        inactiveInfo:
            'They do not count for the size of the group, but they must be in the same stage.',
        option: '{label} ({firm})',
        removeFrom: 'Remove from {group}',
    },
    mixedStages: {
        detail: '{summary}. {roster}. Accounts in different stages ({stages}) need different sizes, so keep one stage in this group and take the others off the copier now.',
        title: 'Accounts in different stages',
    },
    name: 'Group name',
    rename: {
        button: 'Edit {name}',
        save: 'Save',
    },
    simulation: {
        changed: 'The group changed. Run the simulation again.',
        failed: 'The simulation could not run',
        figure: {
            'all-bust-same-day': {
                label: 'All accounts lost on the same day',
                note: 'How often one bad day costs you the whole group.',
            },
            'any-bust': {
                label: 'At least one account lost',
                note: 'How often one or more accounts of the group are lost.',
            },
            'days-to-first-bust': {
                label: 'Days until the first account is lost',
                note: 'Only simulations in which an account is lost.',
            },
            'horizon-credit': {
                label: 'Still to ask for at the end',
                note: 'What the remaining accounts could still pay out. You have not received this.',
            },
            'realized-payout': {
                label: 'Payouts in {days} days',
                note: 'What you receive, all accounts together.',
            },
            'reset-fees': {
                label: 'Funded reset fees',
                note: 'What resets of funded accounts cost, all accounts together.',
            },
        },
        heading: 'When all accounts lose together',
        leftOut:
            'Not included, because no size could be calculated: {accounts}.',
        margin: 'Margin ± {margin}',
        method: 'The accounts win and lose together. Every account risks {risk} per trade, for {days} days, in {trials} simulations.',
        noBust: 'No account was lost in any simulation',
        noSize: 'This group has no size yet.',
        notSimulated: 'Not simulated',
        notSimulatedReason: 'Not simulated: {reason}',
        run: 'Simulate group',
        runAgain: 'Run again',
        running: 'Simulating…',
    },
    sizing: {
        allAccounts: 'All accounts together',
        appearsOnceLoaded: 'The size of the group appears here.',
        balanceDate: 'Balance from {date}',
        belowOneContract:
            'One contract at this stop risks more than {accounts} may take.',
        contracts: 'Contracts per account',
        contractsCaption: '{risk} per contract at this stop',
        contractsHint: 'Fill in your stop to see how many contracts fit.',
        contractsTitle: 'Contracts for your stop',
        countBlock: 'Asking for a payout from {accounts} together: {reason}.',
        decidedBy: 'Now that is {accounts}.',
        divergence:
            '{account} could take {ownRisk} on trade {trade}, but the group takes the lowest amount: {groupRisk}',
        exposureInfo:
            'The most the group can lose on one day, all accounts together.',
        failed: 'The size could not be checked',
        groupSize: 'Risk per trade for each account',
        label: 'Size of {group}',
        ladderLabel: 'Risk per trade for {group}',
        leftOut:
            '{count, plural, one {{members} account} other {{members} accounts}} not included: {accounts}.',
        liveTriggersEnforced:
            'Counts the known rules for when the firm moves an account to live.',
        liveTriggersNotChecked:
            'Not all rules for going live are known here, so check yourself whether a payout moves an account to live.',
        loading: 'The size of the group is still loading.',
        lowestDecides:
            'Every account takes the same trade, so the account that may risk the least decides.',
        maxDailyLoss: 'Most you can lose in a day',
        memberStop: '{account}: {reason}',
        more: 'Trades, contracts and simulation',
        notCalculated: 'Not calculated',
        payoutCountConcurrent:
            'This counts all accounts that are ready for a payout as asking together.',
        payoutCountNotChecked:
            'The number of payouts at this firm is unknown, so its payout limit was not checked.',
        perAccount: 'Trades per account',
        refused: 'No position fits this stop',
        refusedDetail: 'One contract already risks {risk}.',
        shareOfCushion: 'That is {share} of the cushion of all accounts.',
        shortLadder:
            'The table counts with a loss on every trade. After {count, plural, one {{count, number} loss} other {{count, number} losses}} in a row there is no next trade that day.',
        staleBalance: 'Balance from {date}, too old',
        staleReason:
            'An eval or live account needs the balance of the last trading day.',
        staleShort: 'Balance too old',
        stateUnknown: 'the account could not be checked',
    },
    summary:
        '{stage, select, eval {{count, plural, one {{count, number} evaluation account} other {{count, number} evaluation accounts}}} funded {{count, plural, one {{count, number} funded account} other {{count, number} funded accounts}}} other {{count, plural, one {{count, number} live account} other {{count, number} live accounts}}}}',
    terms: {
        dailyCeiling: 'Stop at a profit of {amount} on a day.',
        dailyTrigger: 'Stop trading at {amount} on a day.',
        maxTrades:
            'At most {count, plural, one {{trades} trade} other {{trades} trades}} a day.',
        profitCeiling: 'At most {amount} profit today. {constraint}',
        stopRule: {
            afterLosses:
                'Stop after {count, plural, one {{losses} loss} other {{losses} losses}}.',
            afterTarget: 'Stop at a profit of {amount}.',
            dayGreen: 'Stop once the day is in profit.',
            firstWin: 'Stop after the first win.',
            none: 'No rule to stop for the day.',
        },
    },
    unassignedTitle: 'Accounts not in a group',
} as const;
