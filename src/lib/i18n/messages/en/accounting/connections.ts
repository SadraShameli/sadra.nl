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
        eboekhoudenSecret: 'Key (access token)',
        eboekhoudenSource: 'Name for this link in eBoekhouden',
        eboekhoudenSourceDescription:
            'The name this site uses to log in there. You can leave it as it is.',
        moneybirdAdministration: 'Administration',
        moneybirdSecret: 'Key (personal access token)',
        planeDescription:
            'Books payouts from Plane.com. You choose the paying firm for each CSV you upload.',
        riseDescription:
            'Books payouts when they reach your Rise balance. The same payment coming in through Wise is skipped.',
        wiseIncoming: 'Imports incoming transfers too',
        wiseIncomingDescription:
            'A payout that is already in a Plane or Rise CSV is skipped.',
        wiseProfile: 'Profile',
        wiseSandbox: 'Test environment',
        wiseSecret: 'Key (API token)',
    },
    form: {
        add: 'Add connection',
        clearSelection: 'Clear selection',
        created: 'Connection added.',
        currentOption: 'Current: {value}',
        label: 'Name',
        labelPlaceholder: 'e.g. Primary account',
        load: 'Load',
        loadField: 'Load the choices for {field}',
        loadFirst: 'Load the choices first',
        pickOne: 'Choose one',
        provider: 'Provider',
        refresh: 'Refresh',
        secretHint: 'Fill this in only to replace it.',
        secretSaved: 'Saved',
        tokenFirst: 'Fill in the key first',
    },
    manager: {
        activated: '{label} is now active.',
        active: 'Active',
        added: 'Added {date}',
        close: 'Close',
        deleted: 'Connection deleted.',
        deleteDescription:
            'Its booking rules and bank accounts are deleted with it. Past imports stay.',
        deleteTitle: 'Delete “{label}”?',
        editTitle: 'Edit connection',
        emptyDescription:
            'Add a bank, card or accounting connection to start importing.',
        emptyTitle: 'No connections yet',
        inactive: 'Inactive',
        lastUsed: 'Last used {date}',
        metaValue: '{label}: {value}',
        neverUsed: 'Never used',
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
        testing: 'Testing the connection…',
        testPassed: 'Works, {detail}.',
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
