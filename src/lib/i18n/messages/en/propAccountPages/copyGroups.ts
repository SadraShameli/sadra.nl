export const copyGroupsPageMessages = {
    accountsLoadFailed: 'Your accounts could not be loaded',
    archived: 'Archived',
    conflict: {
        explanation:
            '{candidate} is {stage}, but {group} already has members in another stage: {members}. Every member of a group must share one stage, inactive and archived members included. Remove those members first, or add {candidate} to a group of {stage} accounts.',
        member: '{label} ({stage})',
        memberWithState: '{label} ({stage}, {state})',
        thisAccount: 'This account',
        title: '{account} cannot join {group}',
    },
    create: {
        created: '{name} created',
        form: 'Create a copy group',
        name: 'Group name',
        submit: 'Create group',
    },
    delete: {
        button: 'Delete {name}',
        confirm: 'Delete group',
        deleted: '{name} deleted',
        description:
            '{count, plural, =0 {It has no members.} one {Its {members} member leaves the group and stay as accounts.} other {Its {members} members leave the group and stay as accounts.}} Nothing else is deleted.',
        title: 'Delete the copy group “{name}”?',
    },
    emptyDescription:
        'Create a group above, then add the accounts your copier trades together.',
    emptyTitle: 'No copy groups yet',
    lead: 'Accounts you trade together through a trade copier. Every member of a group must be in one stage, inactive and archived members included. The active members are sized together as one correlated bet.',
    loadFailed: 'Your copy groups could not be loaded',
    loading: 'Loading your copy groups',
    members: {
        accountToAdd: 'Account to add to {group}',
        add: 'Add',
        addForm: 'Add an account to {group}',
        addTo: 'Add to {group}',
        choose: 'Choose an account',
        chooseRequired: 'Choose an account to add.',
        inactive: 'Inactive or archived members.',
        inactiveInfo:
            "They get no group sizing, but they still count when a new member''s stage is checked.",
        inactiveTitle: 'Inactive or archived members',
        option: '{label} ({stage}, {firm})',
        removeFrom: 'Remove from {group}',
    },
    metaDescription:
        'Group the prop accounts your trade copier trades together, one stage per group.',
    metaTitle: 'Copy groups',
    mixedStages: {
        detail: '{summary}. {roster}. Group sizing needs every active member in one stage. Decide which stage this group trades, take the other accounts off the copier now, then remove them from the group. Do not copy one size across stages: each stage has its own sizing rule, so one size copied across {stages} accounts is wrong for at least one of them.',
        title: 'Mixed stages',
    },
    rename: {
        button: 'Rename {name}',
        cancel: 'Cancel',
        label: 'New name for {name}',
        save: 'Save name',
    },
    simulation: {
        changed:
            'The group changed since the last run. Run it again for current figures.',
        failed: 'The simulation could not run',
        figure: {
            'all-bust-same-day': {
                label: 'Every account busts on the same day',
                note: 'The share of trials in which all accounts bust together on one day: the copied loss that takes the whole group out at once.',
            },
            'any-bust': {
                label: 'At least one account busts',
                note: 'The share of trials in which any account of the group busts inside the horizon.',
            },
            'days-to-first-bust': {
                label: 'Days until the first bust',
                note: 'Counted only in trials where at least one account busts.',
            },
            'horizon-credit': {
                label: 'End-of-horizon credit (not cash)',
                note: 'What the accounts still alive at the horizon could request, one capped request each. Reported apart from the cash above: it is not cash received.',
            },
            'realized-payout': {
                label: 'Payouts the group receives',
                note: 'Expected cash received after the profit split, summed over every account across {days} days.',
            },
            'reset-fees': {
                label: 'Funded reset fees',
                note: 'Expected fees paid to reset accounts that hit their drawdown, summed over the group.',
            },
        },
        heading: 'Correlated bust risk and payouts',
        leftOut: 'Left out because they could not be sized: {accounts}.',
        method: "Every copy trades {risk} per trade, placed within its own plan''s rules, over a {days}-day funded horizon and {trials} trials. The accounts take the same trades, the same wins and losses on each one, so accounts on different plans bust together when one loss reaches their different cushions.",
        noBust: 'No account busted in any trial',
        noSize: 'The group has no documented size to simulate at yet.',
        notSimulated: 'Not simulated',
        notSimulatedReason: 'Not simulated: {reason}',
        run: 'Simulate group',
        runAgain: 'Run again',
    },
    sizing: {
        belowOneContract:
            'One contract at this stop risks more than the size allowed for {accounts}.',
        contracts: 'Contracts per copy',
        contractsCaption: '{risk} risk each at this stop',
        countBlock: 'Requesting from {accounts} together: {reason}.',
        divergence:
            "{account} would size trade {trade} at {ownRisk}, above the group''s {groupRisk} (the group takes the smaller)",
        enterBalance:
            "Enter today''s balance for {account} to see the group size.",
        exposureInfo:
            "Combined exposure: the sum of each account''s own documented rung. It is an upper bound on the group worst case, because the shared copy size is never larger than any member''s own.",
        failed: 'Sizing and exposure could not be checked',
        groupSize: 'Documented size for every copy',
        groupSizeCaption: 'Set by {accounts} on {date}',
        label: 'Sizing for {group}',
        ladderLabel: 'Documented ladder for {group}',
        leftOut:
            '{count, plural, one {{members} member} other {{members} members}} not included: {accounts}.',
        liveTriggersEnforced:
            "The group size applies each member firm''s verified live-account triggers.",
        liveTriggersNotChecked:
            "Live triggers not checked: this group''s firm rules for moving an account live are not all verified here, or its firm-wide payout count is unknown, so the group size may be one the firm moves live.",
        loading: 'Sizing and exposure are still loading.',
        maxDailyLoss: 'Worst-case daily loss',
        noCushion: 'No cushion room left for {accounts}.',
        noGroupSize:
            "No rung fits the group''s room today, so the group has no size.",
        payoutCountConcurrent:
            'This counts the members ready to request a payout, with no request pending, as filing together.',
        payoutCountNotChecked:
            "Firm payout limit not checked: the firm''s paid payout count is unknown for this group, so whether the members filing together would reach the verified firm limit was not checked.",
        refreshConsequence: 'The sizing and exposure shown may be out of date.',
        refreshFailed: 'Sizing and exposure could not be refreshed',
        refused: 'The group size cannot be placed at this stop',
        refusedDetail: 'It is below one contract, which risks {risk}.',
        shareOfCushion: '{share} of the combined cushion',
        source: 'Source: {sources}.',
        staleTitle:
            'The balance for {account} is from {date}, too old to size from',
        stateUnknown: 'its account state could not be checked',
        unsizedTitle: '{account} could not be sized',
    },
    stagesAndFirms: '{stages}. Firms: {firms}',
    terms: {
        dailyCeiling: 'Daily profit ceiling: {amount}.',
        dailyTrigger: 'Daily stop trigger: {amount}.',
        maxTrades:
            'At most {count, plural, one {{trades} trade} other {{trades} trades}} a day.',
        profitCeiling: 'Profit ceiling today: {amount}. {constraint}',
        stopRule: {
            afterLosses:
                'Stop rule: stop after {count, plural, one {{losses} loss} other {{losses} losses}}.',
            afterTarget: 'Stop rule: stop after {amount} of profit.',
            dayGreen: 'Stop rule: stop once the day is green.',
            firstWin: 'Stop rule: stop after the first win.',
            none: 'Stop rule: none.',
        },
    },
    title: 'Copy groups',
    unassignedEmpty: 'Every active account is in a group.',
    unassignedTitle: 'Accounts not in a group',
} as const;
