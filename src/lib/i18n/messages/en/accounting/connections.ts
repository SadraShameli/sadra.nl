export const connectionMessages = {
    active: {
        set: {
            accounting:
                'Accounting: <connection>{descriptor} · {label}</connection>',
            transactions:
                'Source: <connection>{descriptor} · {label}</connection>',
        },
        unset: {
            accounting: 'No accounting connection set.',
            transactions: 'No transaction source set.',
        },
    },
    counterpart: {
        info: 'These names come from your booking rules, so a payout is booked on the same counterpart as its purchase.',
        none: 'Choose an existing counterpart',
    },
    credentials: {
        eboekhoudenSecret: 'Access token',
        eboekhoudenSource: 'Name for this link in eBoekhouden',
        moneybirdAdministration: 'Administration',
        moneybirdSecret: 'Personal access token',
        planeDescription:
            'Books payouts from Plane.com. You choose the paying firm for each CSV you upload.',
        riseDescription:
            'Books payouts when they reach your Rise balance. The same payment coming in through Wise is skipped.',
        wiseIncoming: 'Imports incoming transfers too',
        wiseIncomingDescription:
            'Also imports payouts that arrive in Wise. A payout that is already in a Plane or Rise CSV is skipped.',
        wiseProfile: 'Profile',
        wiseSandbox: 'Test environment',
        wiseSecret: 'API token',
    },
    form: {
        add: 'Add connection',
        cancel: 'Cancel',
        clearSelection: 'Clear selection',
        created: 'Connection added.',
        currentOption: 'Current: {value}',
        label: 'Label',
        labelPlaceholder: 'e.g. Primary account',
        load: 'Load',
        loadFirst: 'Load options first',
        newTitle: 'Add connection',
        pickOne: 'Choose one',
        provider: 'Provider',
        providerOption:
            '{label} ({role, select, accounting {accounting} other {transactions}})',
        refresh: 'Refresh',
        saveFailed: 'The connection could not be saved.',
    },
    manager: {
        activated: '{label} is now active.',
        active: 'Active',
        added: 'Added {date}',
        addedAndUsed: 'Added {date} · last used {lastUsed}',
        close: 'Close',
        deleted: 'Connection deleted.',
        deleteDescription:
            'Its booking rules and bank accounts are deleted with it. Past imports stay.',
        deleteTitle: 'Delete “{label}”?',
        editTitle: 'Edit connection',
        emptyDescription:
            'Add a bank, card or accounting connection to start importing.',
        emptyTitle: 'No connections yet',
        metaSet: 'Set',
        metaValue: '{label}: {value}',
        sectionDescription: {
            accounting:
                'Where bookings are posted. The active one is used for every import.',
            transactions:
                'Where transactions come from: your banks, cards and CSV files.',
        },
        sectionTitle: {
            accounting: 'Accounting',
            transactions: 'Transaction sources',
        },
        setActive: 'Set active',
        test: 'Test',
        testFailed: '{label}: {detail}',
        testPassed: '{label}: OK · {detail} · {latency} ms',
        unknownKind: 'This type of connection is not supported: {kind}.',
        updated: 'Connection updated.',
    },
    missing: {
        description: {
            accounting:
                'Add your accounting software under Connections to load its data.',
            transactions:
                'Add a bank or a CSV source under Connections to see its transactions.',
        },
        open: 'Open connections',
        title: {
            accounting: 'No accounting connection',
            transactions: 'No transaction source',
        },
    },
} as const;
