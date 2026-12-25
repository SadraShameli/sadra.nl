export const importPageMessages = {
    accountsRefreshConsequence:
        'The names are checked against an earlier list. Try again if you changed an account.',
    accountsRefreshFailed: 'Your accounts could not be refreshed',
    button: {
        accounts:
            '{count, plural, one {Import {rows} account} other {Import {rows} accounts}}',
        snapshots:
            '{count, plural, one {Import {rows} balance} other {Import {rows} balances}}',
    },
    columnsLabel: 'Columns',
    consequence: {
        accounts: 'You can import once your accounts are loaded.',
        firms: 'You can import once your firms are loaded.',
        snapshots: 'You can import once your balances are loaded.',
    },
    csvText: 'CSV text',
    file: {
        choose: 'Choose CSV',
        clear: 'Remove file',
        loaded: 'File loaded',
        notLoaded: 'The file was not loaded',
        unreadable: 'The file {name} could not be read',
        upload: {
            accounts: 'Upload a CSV file of accounts',
            snapshots: 'Upload a CSV file of balances',
        },
    },
    fixIssues: 'Correct every row first. All rows are imported, or none.',
    heading: {
        accounts: 'Import accounts',
        snapshots: 'Import balances',
    },
    hint: {
        accountLabel: 'The name of an active account.',
        accountSize: 'Whole dollars, for example 50000.',
        cumulativePayout: 'What you received after the profit split. {money}',
        dashboardConvention: '{values}. Empty means {default}.',
        dashboardFloor: 'The lowest balance your firm allows. {money}',
        date: 'For example 2026-12-24.',
        externalAlias:
            'The name your firm uses for the account. Never enter a password.',
        firm: 'One of: {firms}. With {ledgerOnly} it can also be one of your own firms.',
        firmBalance: 'As your firm shows it. {money}',
        freeText: 'Free text.',
        fundedReset: 'yes or no; only on plans that offer a funded reset.',
        highestEodBalance: 'The highest balance at the end of a day. {money}',
        label: 'Your own name for the account, different from your other accounts.',
        liveStartBalance: 'For live accounts. {money}',
        maxTradesPerDay: 'Optional. Your own limit on trades per day.',
        money: 'An amount such as 1234.56.',
        offeredFlag: 'yes or no; only on plans that offer it.',
        payoutRequestOverride: 'Optional. Your own amount per payout.',
        personalCap: 'Optional. Your own limit, stricter than the plan.',
        plan: 'The code from the list of plans below. With {ledgerOnly}, the name your firm uses.',
        retainedCushion: 'Optional. The cushion you keep in the account.',
        round: 'The name of an open round, or empty.',
        stage: '{stages}.',
        tags: 'With commas between them and quotes around the cell.',
        tracking:
            '{values}. Empty means {modeled}. With {ledgerOnly} you only keep track of the money.',
        wholeNumber: 'A whole number.',
    },
    imported: {
        accounts:
            '{count, plural, one {{rows} account} other {{rows} accounts}} imported.',
        snapshots:
            '{count, plural, one {{rows} balance} other {{rows} balances}} imported.',
    },
    lead: 'Add many accounts or balances at once from a CSV file.',
    metaDescription: 'Add many accounts or balances at once from a CSV file.',
    metaTitle: 'Import',
    nothingImported: 'Nothing was imported',
    notImportable: 'This CSV cannot be imported',
    placeholder: {
        accounts: 'Paste your accounts here, with the column names first',
        snapshots: 'Paste your balances here, with the column names first',
    },
    plans: {
        button: 'Codes of the plans',
        none: 'None',
        optIns: 'Extra options',
        plan: 'Plan',
        title: 'Codes for the column “plan”',
    },
    preview: {
        check: 'Check',
        columnIssue: '{column}: {problem}',
        readReady: '{rows} rows read, all ready to import.',
        readWithIssues:
            '{rows} rows read; {affected} with {count, plural, one {an issue} other {{issues} issues}} in total.',
        ready: 'Ready',
        row: 'Row',
        rowIssue: 'The row {problem}',
        warning: 'Check {issue}',
        warnings:
            '{count, plural, one {{rows} row has a remark} other {{rows} rows have a remark}}. Check it before you import.',
    },
    required: 'Required',
    snapshotCheck: {
        olderSnapshots:
            'Older balances of the account are checked when you import.',
        rows: 'Every row is checked before anything is saved.',
        stages: 'The stage of an account on a date can still change when you import.',
        summary: 'If one row is wrong, nothing is saved.',
        title: 'What is checked',
    },
    snapshotsLoadFailed: 'Your balances could not be loaded',
    tab: {
        accounts: 'Accounts',
        snapshots: 'Balances',
    },
    textHint: 'The first row holds the column names. At most {rows} rows.',
    title: 'Import',
} as const;
