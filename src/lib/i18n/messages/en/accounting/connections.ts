export const connectionMessages = {
    active: {
        set: {
            accounting:
                'Accounting: <connection>{descriptor} · {label}</connection>',
            transactions:
                'Source: <connection>{descriptor} · {label}</connection>',
        },
        unset: {
            accounting: 'No accounting credential set.',
            transactions: 'No transaction source set.',
        },
    },
    counterpart: {
        info: "Sourced from your booking rules' counterpart names, so a payout lands on the same counterpart as its purchase.",
        none: 'Pick an existing counterpart',
    },
    credentials: {
        eboekhoudenSecret: 'Access token',
        eboekhoudenSource: 'Source identifier',
        moneybirdAdministration: 'Administration',
        moneybirdSecret: 'Personal access token',
        planeDescription:
            'Books Plane.com payouts for any firm that pays through Plane. The export has no firm column, so you pick the paying firm each time you upload a CSV.',
        riseDescription:
            'Books payouts when they are paid into your Rise balance. A matching incoming Wise transfer (same amount and currency within 3 days) is skipped when you import both, and the log lists each one skipped.',
        wiseIncoming: 'Import incoming transfers',
        wiseIncomingDescription:
            'Also import incoming transfers (payouts). When a payout CSV, such as Plane or Rise, covers the same money (same amount and currency within 3 days), the Wise row is skipped and the log says so.',
        wiseProfile: 'Profile',
        wiseSandbox: 'Sandbox',
        wiseSecret: 'API token',
    },
    form: {
        add: 'Add credential',
        cancel: 'Cancel',
        clearSelection: 'Clear selection',
        created: 'Credential added',
        currentOption: 'current: {value}',
        label: 'Label',
        labelPlaceholder: 'e.g. Primary account',
        load: 'Load',
        loadFirst: 'Load options first',
        newTitle: 'New credential',
        pickOne: 'Pick one',
        provider: 'Provider',
        providerOption:
            '{label} ({role, select, accounting {accounting} other {transactions}})',
        refresh: 'Refresh',
        saveFailed: 'Could not save credential',
    },
    manager: {
        activated: '{label} is now active',
        active: 'Active',
        added: 'Added {date}',
        addedAndUsed: 'Added {date} · last used {lastUsed}',
        close: 'Close',
        deleted: 'Credential deleted',
        deleteDescription:
            'Its booking rules and bank account mappings are deleted with it. Past runs keep their history.',
        deleteTitle: 'Delete "{label}"?',
        editTitle: 'Edit credential',
        emptyDescription:
            'Add a bank, card or accounting connection to start importing.',
        emptyTitle: 'No connections yet',
        metaSet: '(set)',
        metaValue: '{label}: {value}',
        sectionDescription: {
            accounting:
                'Where bookings are posted. The active one is used for every run.',
            transactions:
                'Where transactions come from: bank APIs and CSV exports.',
        },
        sectionTitle: {
            accounting: 'Accounting',
            transactions: 'Transaction sources',
        },
        setActive: 'Set active',
        test: 'Test',
        testFailed: '{label}: {detail}',
        testPassed: '{label}: OK · {detail} · {latency}ms',
        unknownKind:
            'Unknown credential kind "{kind}": no descriptor registered.',
        updated: 'Credential updated',
    },
    missing: {
        description: {
            accounting:
                'Add the accounting backend under Connections to load its data.',
            transactions:
                'Add a bank or a CSV source under Connections to read its transactions.',
        },
        open: 'Open connections',
        title: {
            accounting: 'No accounting connection',
            transactions: 'No transaction source',
        },
    },
} as const;
