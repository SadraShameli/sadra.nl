export const runMessages = {
    browser: {
        allStatuses: 'All statuses',
        allTargets: 'All administrations',
        bookings: 'Bookings',
        created: 'Created',
        emptyDescription: 'Every import appears here with its bookings.',
        emptyTitle: 'No imports yet',
        in: 'In',
        noun: 'imports',
        out: 'Out',
        result: 'Result',
        search: 'Search by counterpart',
        start: 'Start import',
        startDate: 'From',
        status: 'Status',
        target: 'Administration',
        unknowns: 'Unknown names',
        unreadable: 'This number could not be read.',
    },
    detail: {
        bookings: 'Bookings',
        checkConnection: 'Check the connection',
        empty: 'This import has no bookings',
        interruptedDetail:
            'Some bookings may already be posted. Continue it below: each booking is looked up first.',
        interruptedTitle: 'This import stopped while it was posting',
        lead: 'Transactions from {since}, for {target}.',
        name: 'Import of {date}',
    },
    log: {
        emptyDescription: 'Start an import to see what happens.',
        emptyTitle: 'No events yet',
        error: 'Error',
        stages: {
            build: 'Bookings',
            'fetch-fx': 'Exchange rates',
            post: 'Posting',
            sources: 'Sources',
        },
        warn: 'Warning',
    },
    plan: {
        abort: 'Abort',
        changeCsv: 'Change CSV',
        chooseCsv: 'Choose CSV',
        noSource: 'Choose at least one source.',
        payingFirm: 'Paying firm',
        problems: {
            file: 'Choose a CSV file.',
            payer: 'Choose the firm that paid.',
        },
        resolvingStart: 'Finding your latest booking',
        run: 'Read transactions',
        sources: 'Sources',
        startDate: 'Start date',
        startDateInFuture:
            'This date is in the future. Choose today or an earlier day.',
        startDateNote:
            'Older transactions are not read. Bookings posted from here are recognized as long as their reference and description were not changed. Entries made by hand can be booked twice.',
        unread: {
            failedSources:
                '{count, plural, one {# source} other {# sources}} could not be read',
            skippedNoBank:
                '{count, plural, one {# transaction had} other {# transactions had}} no bank account',
            startFrom: 'Start from {date}',
            title: 'The import from {date} left transactions out',
            unknownNames:
                '{count, plural, one {# name had} other {# names had}} no booking rule',
        },
    },
    progress: {
        log: 'Log',
        stages: {
            build: 'Build bookings',
            'fetch-fx': 'Exchange rates',
            post: 'Post',
            sources: 'Sources',
        },
        title: 'Progress',
    },
    push: {
        allPosted:
            '{count, plural, one {The booking is} other {All # bookings are}} posted.',
        continue: 'Continue',
        continueDescription:
            'Bookings that are already in {target} are not sent again. If you changed the reference or description there, that booking is sent twice.',
        continuePosting: 'Continue posting',
        continueTitle: 'Continue this import?',
        counts: '{posted, number} posted{failed, plural, =0 {} other {, # failed}}{unconfirmed, plural, =0 {} other {, # not confirmed}}',
        done: 'Posted {posted, plural, one {# booking} other {# bookings}}.',
        handWarning: 'Entries made by hand can be booked twice.',
        nonePosted:
            '{count, plural, one {The booking is} other {The # bookings are}} not posted yet.',
        partly: 'Posted {posted, number}{failed, plural, =0 {} other {, # failed}}{unconfirmed, plural, =0 {} other {, # not confirmed}}. The reason is below each booking.',
        postDescription:
            'They are added to {target} right away. You can only change or delete them there.',
        postingNow: 'Posting now: {posted, number} of {total, number}.',
        postTitle:
            'Post {count, plural, one {# booking} other {# bookings}} to {target}?',
        postTo: 'Post to {target}',
        progress: '{current, number} of {total, number}',
        recognizedNote:
            'Bookings posted from here are recognized as long as their reference and description were not changed.',
        somePosted:
            '{posted, number} posted, {left, number} left to post{failed, plural, =0 {} other { (# failed)}}{unconfirmed, plural, =0 {} other {, # not confirmed}}.',
        unconfirmed:
            '{posted, number} posted, {left, number} not confirmed yet.',
    },
    recent: { all: 'All imports', title: 'Latest imports' },
    results: {
        audit: 'Recognized names ({count})',
        bookings: 'Bookings ({count})',
        charts: 'Charts',
        connectionNeeded: 'Add your accounting software to post',
        description: 'Check the bookings before you post them.',
        emptyDescription: 'The import is done, but there is nothing to book.',
        emptyTitle: 'Nothing to post',
        noBookings: 'No bookings: every name is still unknown',
        openConnections: 'Open connections',
        perCounterpart: 'Per counterpart',
        showUnknowns: 'Show names',
        title: 'Preview',
        totals: 'Totals',
        unknowns: 'Unknown ({count})',
        unknownsDetail:
            'Their transactions are not in the bookings. Add a rule, then start the import again.',
        unknownsTitle:
            '{count, plural, one {# name has} other {# names have}} no booking rule yet',
    },
} as const;
