export const accountDetailAccountsMessages = {
    actions: {
        archive: 'Archive',
        archiveDescription:
            'It leaves the account list until you show archived accounts, and its history stays in your totals. You can restore it at any time.',
        archiveNamed: 'Archive {account}',
        archiveTitle: 'Archive “{account}”?',
        deleteDescription:
            'This permanently removes the account with its balances, payouts, fees, events and sizing decisions. Archive it instead to keep its history in your totals.',
        deleteNamed: 'Delete {account}',
        deleteTitle: 'Delete “{account}”?',
        open: 'Open',
        restore: 'Restore',
        restoreNamed: 'Restore {account}',
    },
    archived: 'Archived',
    asOf: 'as of {date}',
    balancesFailed: 'Balances could not be loaded',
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
        archivedMember: 'archived',
        memberStatus: {
            busted: 'busted',
            closed: 'closed',
            concluded: 'concluded',
            suspended: 'suspended',
        },
        noActiveMembers: 'No active members',
    },
    copyGroupsFailed: 'Your copy groups could not be loaded',
    cushionNotLoaded:
        'The cushion is shown once your payouts, events and rulebook have loaded.',
    empty: {
        action: 'Add your first account',
        description: 'Add an account to track its balance, stage and payouts.',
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
        toolbar: 'Account filters',
    },
    ledgerOnly: 'Ledger only',
    loadedConsequence: 'The table shows the last loaded accounts.',
    loading: 'Loading your accounts',
    noBalance: 'No balance snapshot is recorded for this account yet.',
    noCopyGroup: 'None',
    noMatch: {
        description: 'No account matches these filters.',
        title: 'Nothing to show',
    },
    noNextPayout: 'None',
    notValued: 'Not valued',
    readOnly: {
        archivedCushion:
            'An archived account is not reconstructed, so its cushion is not computed.',
        badge: '{issue}. Read-only.',
        closing:
            'While it is read-only, the account cannot be edited here and gets no sizing advice. Archiving keeps its payouts and fees in your totals; deleting it removes its balances, payouts, fees and events for good.',
        corruptPersonalRules:
            'Its saved caps and limits cannot be read, and showing them as unset would hide rules you set. {repair}.',
        corruptTags:
            'The saved tags of this account cannot be read, so they show as none. Saving the account with at least one tag replaces them.',
        issue: '{issue}. {explanation}',
        plan: {
            'account-size-mismatch':
                "The stored account size disagrees with the size of its plan, so the plan rules cannot be applied safely. {repair}, or archive it and add it again as a new account with the plan's account size.",
            'corrupt-opt-ins':
                'Its saved funded reset and early withdrawal choices cannot be read, and guessing them could change the plan rules. {repair}, or archive it and add it again as a new account with the right opt-ins.',
            'opt-in-not-offered':
                'The plan does not offer an opt-in this account took (the firm may have dropped it), so its rules with that opt-in are not known. {repair}, or archive it and add it again as a new account without that opt-in.',
            'unknown-firm': 'This firm is no longer modeled.',
            'unknown-plan-serial': 'This plan is no longer modeled.',
        },
        title: 'Read-only account: {account}',
    },
    refreshFailed: 'The accounts could not be refreshed',
    sort: {
        ascending: 'Sorted ascending, switch to descending',
        by: 'Sort by',
        descending: 'Sorted descending, switch to ascending',
        key: {
            cushion: 'Cushion',
            'expected-value': 'Expected payouts',
            label: 'Label',
            readiness: 'Payout readiness',
        },
        readinessPending:
            'Payout readiness is not computed yet, so this sort falls back to the label.',
    },
    title: 'Accounts',
    toast: {
        archived: '{account} archived',
        deleted: '{account} deleted',
        restored: '{account} restored',
    },
    unlistedFirmConsequence:
        'Accounts at a firm you added show it as an unlisted firm until your firms load.',
} as const;
