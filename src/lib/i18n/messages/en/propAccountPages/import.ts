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
    column: {
        account: 'Account',
        asOf: 'Date',
        balance: 'Balance',
        firm: 'Firm',
        label: 'Name',
        plan: 'Plan',
        stage: 'Stage',
    },
    columns: {
        description:
            'The first line of your file holds these names, in any order. At most {rows} lines below it.',
        example: 'Download example',
        exampleFile: {
            accounts: 'accounts-example.csv',
            snapshots: 'balances-example.csv',
        },
        fill: 'What to fill in',
        hideOptional: 'Hide optional columns',
        name: 'Column',
        showOptional:
            '{count, plural, one {Show {count, number} optional column} other {Show {count, number} optional columns}}',
        title: 'Columns of the file',
    },
    consequence: {
        accounts: 'You can import once your accounts are loaded.',
        firms: 'You can import once your firms are loaded.',
        snapshots: 'You can import once your balances are loaded.',
    },
    csvText: 'Or paste the text of the file',
    file: {
        choose: 'Choose a CSV file',
        clear: 'Clear',
        notLoaded: 'The file was not loaded',
        unreadable: 'The file {name} could not be read',
        upload: {
            accounts: 'Upload a CSV file of accounts',
            snapshots: 'Upload a CSV file of balances',
        },
    },
    fixIssues: 'Correct every line first. All lines are imported, or none.',
    heading: {
        accounts: 'CSV with accounts',
        snapshots: 'CSV with balances',
    },
    hint: {
        accountLabel: 'The name of an active account.',
        accountSize: 'Whole dollars, for example 50000.',
        cumulativePayout: 'What you received after the profit split. {money}',
        dashboardConvention: '{values}. Empty means {default}.',
        dashboardFloor: 'The lowest balance your firm allows. {money}',
        date: 'YYYY-MM-DD, for example 2026-12-24.',
        externalAlias:
            'The name your firm uses for the account. Never enter a password.',
        firm: 'The name or the code: {firms}. With {ledgerOnly} it can also be one of your own firms.',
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
        plan: 'The code or the name, see “Plan codes”. With {ledgerOnly}, the name your firm uses.',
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
    nothingImported: 'Nothing was imported',
    notImportable: 'This CSV cannot be imported',
    placeholder: {
        accounts: 'label,firm,plan,accountSize,stage,purchasedOn',
        snapshots: 'account,asOf,balance',
    },
    plans: {
        button: 'Plan codes',
        code: 'Code for the column plan',
        copied: '{code} copied.',
        copy: 'Copy {code}',
        copyFailed: 'The code could not be copied.',
        firm: 'Firm',
        optIns: 'Extra: {options}',
        plan: 'Plan',
        title: 'Plan codes',
    },
    preview: {
        check: 'Check',
        columnIssue: '{column}: {problem}',
        line: 'Line',
        lineIssue: 'This line {problem}',
        lineNumber: 'Line {line}',
        readReady:
            '{rows, plural, one {{rows, number} account read, ready to import.} other {{rows, number} accounts read, all ready to import.}}',
        readReadyBalances:
            '{rows, plural, one {{rows, number} balance read, ready to import.} other {{rows, number} balances read, all ready to import.}}',
        readWithIssues:
            '{rows, plural, one {{rows, number} line} other {{rows, number} lines}} read; {affected, plural, one {{affected, number} line needs} other {{affected, number} lines need}} your attention.',
        ready: 'Ready',
        warning: 'Check {issue}',
        warnings:
            '{count, plural, one {{rows} line has a remark} other {{rows} lines have a remark}}. Check it before you import.',
    },
    snapshotCheck: {
        olderSnapshots:
            'Older balances of the account are checked when you import.',
        stages: 'The stage of an account on a date can still change when you import.',
    },
    snapshotsLoadFailed: 'Your balances could not be loaded',
    submit: {
        accounts: 'Import accounts',
        snapshots: 'Import balances',
    },
    tab: {
        accounts: 'Accounts',
        snapshots: 'Balances',
    },
} as const;
