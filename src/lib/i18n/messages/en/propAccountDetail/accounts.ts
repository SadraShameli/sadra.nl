export const accountDetailAccountsMessages = {
    actions: {
        archive: 'Archive',
        archiveDescription:
            'It leaves the list, but its history stays in your totals. You can restore it.',
        archiveNamed: 'Archive {account}',
        archiveTitle: 'Archive “{account}”?',
        deleteDescription:
            'The account and everything in it are deleted for good. Archive it to keep it in your totals.',
        deleteNamed: 'Delete {account}',
        deleteTitle: 'Delete “{account}”?',
        open: 'Open',
        restore: 'Restore',
        restoreNamed: 'Restore {account}',
    },
    archived: 'Archived',
    asOf: 'On {date}',
    balancesFailed: 'Your balances could not be loaded',
    column: {
        account: 'Account',
        balance: 'Balance',
        copyGroup: 'Copy group',
        cushion: 'Cushion',
        expectedPayouts: 'Expected payouts',
        firmAndPlan: 'Firm and plan',
        nextAction: 'Next action',
        nextPayout: 'Next payout',
        stage: 'Stage',
        status: 'Status',
    },
    copyGroup: {
        archivedMember: 'Archived',
        memberStatus: {
            busted: 'Lost',
            closed: 'Closed',
            concluded: 'Finished',
            suspended: 'Suspended',
        },
        noActiveMembers: 'No active accounts',
    },
    copyGroupsFailed: 'Your copy groups could not be loaded',
    cushionNotLoaded: 'Appears once everything is loaded.',
    empty: {
        description: 'Add an account to keep track of its balance and payouts.',
        title: 'No accounts yet',
    },
    filter: {
        all: {
            copyGroups: 'All copy groups',
            firms: 'All firms',
            stages: 'All stages',
            statuses: 'All statuses',
            tags: 'All tags',
        },
        copyGroup: 'Copy group',
        firm: 'Firm',
        search: 'Search accounts',
        showArchived: 'Show archived accounts',
        stage: 'Stage',
        status: 'Status',
        tag: 'Tag',
    },
    ledgerOnly: 'Money only',
    loadedConsequence: 'You see the last accounts that loaded.',
    noBalance: 'This account has no balance yet.',
    noCopyGroup: 'None',
    noMatch: {
        description: 'No account matches these filters.',
        title: 'No accounts found',
    },
    noNextPayout: 'None',
    notValued: 'Not calculated',
    readOnly: {
        archivedCushion: 'Not calculated for archived accounts.',
        badge: '{issue}. View only.',
        closing:
            'You cannot edit it now and it gets no advice. If you archive it, its money stays in your totals.',
        corruptPersonalRules: 'Your own limits cannot be read. {repair}.',
        corruptTags:
            'The tags cannot be read. Save the account with new tags to repair it.',
        issue: '{issue}. {explanation}',
        plan: {
            'account-size-mismatch':
                'The size does not fit the plan. {repair}, or archive it and add it again.',
            'corrupt-opt-ins':
                'The extra options of the plan cannot be read. {repair}, or archive it and add it again.',
            'opt-in-not-offered':
                'The plan no longer has an option you chose. {repair}, or archive it and add it again.',
            'unknown-firm': 'This firm is no longer known here.',
            'unknown-plan-serial': 'This plan is no longer known here.',
        },
        title: 'View only: {account}',
    },
    refreshFailed: 'Your accounts could not be refreshed',
    title: 'Accounts',
    toast: {
        archived: '{account} archived.',
        deleted: '{account} deleted.',
        restored: '{account} restored.',
    },
    unlistedFirmConsequence:
        'Until your own firms are loaded, they show as “Other firm”.',
} as const;
