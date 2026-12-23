export const importPageMessages = {
    accountsRefreshConsequence:
        'Labels are checked against the list loaded earlier, which may be out of date. Reload the page before importing if you changed an account since then.',
    accountsRefreshFailed: 'The account list could not be refreshed',
    button: {
        accounts:
            '{count, plural, one {Import {rows} account} other {Import {rows} accounts}}',
        snapshots:
            '{count, plural, one {Import {rows} snapshot} other {Import {rows} snapshots}}',
    },
    columnsLabel: 'Columns and formats',
    consequence: {
        accounts: 'Import needs them to check labels, so it is paused.',
        firms: 'Account import needs them to check firm names, so it is paused.',
        snapshots:
            'Snapshot import needs them to avoid saving a second snapshot for the same account and date, so it is paused.',
    },
    csvText: 'CSV text',
    file: {
        choose: 'Choose CSV',
        clear: 'Clear',
        loaded: 'File loaded',
        notLoaded: 'The file was not loaded',
        unreadable: 'The file {name} could not be read',
        upload: {
            accounts: 'Upload a CSV file of accounts',
            snapshots: 'Upload a CSV file of snapshots',
        },
    },
    fixIssues: 'Fix every issue first; an import saves all rows or none.',
    heading: {
        accounts: 'Import accounts',
        snapshots: 'Import snapshots',
    },
    hint: {
        accountLabel: 'The label of an active account.',
        accountSize: 'Whole dollars, for example 50000.',
        cumulativePayout: 'What you received after the profit split. {money}',
        dashboardConvention: '{values}; empty means {default}.',
        dashboardFloor: 'The max loss level on the dashboard. {money}',
        date: 'Date written as YYYY-MM-DD.',
        externalAlias:
            'The account name the firm shows. Never paste a password or login.',
        firm: 'One of: {firms}. On a {ledgerOnly} row it can also be the name of one of your own firms.',
        firmBalance: 'As the firm dashboard shows it. {money}',
        freeText: 'Free text.',
        fundedReset: 'yes or no; only on plans that offer a funded reset.',
        highestEodBalance: 'The highest end-of-day balance so far. {money}',
        label: 'Your name for the account, unique among active accounts.',
        liveStartBalance: 'For live accounts. {money}',
        maxTradesPerDay:
            'Optional personal cap on trades per day, a whole number.',
        money: 'Dollars like 1234.56; a $ sign is fine, and an amount with thousands separators needs quotes.',
        offeredFlag: 'yes or no; only on plans that offer it.',
        payoutRequestOverride:
            'Optional personal payout request in dollars; the plan minimum still applies.',
        personalCap: 'Optional personal cap in dollars, tighter than the plan.',
        plan: 'The plan serial from the plan list below; on a {ledgerOnly} row, the plan name as the firm shows it.',
        retainedCushion: 'Optional personal retained cushion in dollars.',
        round: 'The label of one of your open rounds; leave empty for none.',
        stage: '{stages}.',
        tags: 'Comma separated; wrap the cell in quotes when it holds a comma.',
        tracking:
            '{values}; empty means {modeled}. A {ledgerOnly} account takes any firm, size and plan name, counts in your cash and firm figures, and is never valued by the engine.',
        wholeNumber: 'A whole number.',
    },
    imported: {
        accounts:
            'Imported {count, plural, one {{rows} account} other {{rows} accounts}}',
        snapshots:
            'Imported {count, plural, one {{rows} snapshot} other {{rows} snapshots}}',
    },
    lead: 'Paste or upload a CSV of accounts or balance snapshots. Every row is checked before anything is saved, and nothing is saved while any row has an issue.',
    loadingAccounts: 'Loading your accounts',
    loadingFirms: 'Loading your firms',
    loadingSnapshots: 'Loading your latest snapshots',
    metaDescription:
        'Import prop firm accounts and balance snapshots from CSV.',
    metaTitle: 'Import accounts',
    nothingImported: 'Nothing was imported',
    notImportable: 'This CSV cannot be imported',
    placeholder: {
        accounts: 'Paste the accounts CSV here, header row first',
        snapshots: 'Paste the snapshots CSV here, header row first',
    },
    plans: {
        button: 'Plan serials',
        none: 'None',
        optIns: 'Offered opt-ins',
        plan: 'Plan',
        title: 'Plan serials for the plan column',
    },
    preview: {
        check: 'Check',
        columnIssue: '{column}: {problem}',
        readReady: '{rows} rows read; every row is ready to import.',
        readWithIssues:
            '{rows} rows read; {affected} with {count, plural, one {an issue} other {{issues} issues}} in total.',
        ready: 'Ready',
        row: 'Row',
        rowIssue: 'The row {problem}',
        warning: 'Check {issue}',
        warnings:
            '{count, plural, one {{rows} ready row has a warning} other {{rows} ready rows have warnings}} worth checking before you import.',
    },
    required: 'required',
    snapshotCheck: {
        olderSnapshots:
            'The import also checks the fields each plan needs in that stage and a clash with an older stored snapshot.',
        rows: 'Each row is checked for format, ranges, duplicates within the file, a clash with the latest stored snapshot of its account, and whether its balances fit the plan, stage and dashboard convention of the account, as the account form checks them. A balance far above the account size is only a warning.',
        stages: 'The preview takes the stage on each date from the purchase and funded dates only, while the import uses the recorded lifecycle events, so near a recorded pass or move live the two can disagree.',
        summary: 'The import saves nothing if a single row fails.',
        title: 'What the preview checks',
    },
    snapshotsLoadFailed: 'The stored snapshots could not be loaded',
    tab: {
        accounts: 'Accounts',
        snapshots: 'Snapshots',
    },
    textHint:
        'Comma or tab separated, with the header row first. At most {rows} rows and 256 KB. Row numbers below count the header as row 1.',
    title: 'Import',
} as const;
