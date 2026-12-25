export const accountingErrorMessages = {
    accountingUnreachable:
        'The connection “{label}” has no accounting software',
    amountRangeReversed: '“Amount from” must not be higher than “Amount to”',
    bookingLock: {
        posted: 'Already posted. Change it in your accounting software.',
        posting: 'This import is being posted right now.',
        uncertain:
            'This booking may already be posted. Post the import again first.',
    },
    bookingNotUpdated: 'Could not update booking',
    credentialKindUnknown: 'Unknown kind of connection “{kind}”',
    credentialNotFound: 'Connection not found',
    credentialNotSaved: 'The connection could not be saved',
    credentialSecretMissing: '“{label}” has no key to test',
    credentialUntestable: '“{label}” cannot be tested',
    credentialWithoutSecret: 'The connection “{kind}” has no key to use here',
    csvColumnMissing: '{label} CSV is missing expected column "{column}"',
    currencyUnknown: 'Not a known ISO 4217 currency code',
    dateRangeReversed: 'End date must be on or after the start date',
    duplicateCheckTooLarge:
        '{count} entries fall in {start} to {end}, which is more than can be checked for duplicates. Post a shorter date range.',
    duplicateMutationPages:
        'eBoekhouden returned the same entries on several pages.',
    eboekhoudenFailed: 'Error from eBoekhouden ({code}): {reason}',
    eboekhoudenKeyRefused:
        'The token was refused by eBoekhouden. Add a new one under Connections',
    ecbCurrencyMissing: 'No ECB rates loaded for currency {currency}',
    ecbRateMissing: 'No ECB rate available on or before {date}',
    ecbTimedOut: 'ECB request timed out',
    ecbUnavailable: 'ECB fetch failed: {status} {statusText}',
    fieldLoaderMissing: 'No options loader registered for {label}.{field}',
    fieldNotSelect: 'Field "{field}" is not a select on {label}',
    groupingTooFine: 'Choose a larger grouping for this date range.',
    historyUnavailable:
        'The entries could not be loaded from your accounting software.',
    importFailed: 'The import failed.',
    ledgerMovementsUnavailable:
        'The ledger movements could not be loaded from your accounting software.',
    ledgerMovementsUnsupported:
        'This accounting software does not give ledger movements.',
    ledgersReachable: '{count, plural, one {# ledger} other {# ledgers}} found',
    metaFieldRequired:
        '{field, select, moneybirdAdministration {Administration} wiseProfile {Profile} other {{field}}} is required',
    moneybirdAdministrationMissing:
        'MoneybirdClient requires an administrationId',
    moneybirdFailed: 'Moneybird gave an error ({status}): {reason}',
    optionsNotLoaded: 'Could not load options',
    payerMissing:
        'Plane.com CSV has no payer: pick which firm paid this export',
    posting: {
        contactFailed: 'its contact could not be found or added ({reason})',
        extraPayments:
            'invoice {invoiceId} has {count} payments; remove the extra ones there first',
        knownReference:
            'an entry there already has this payment reference: this booking is probably posted and its description was changed; check it there',
        knownReferenceStart:
            'an entry there already has this payment reference: either this booking is probably posted and its description was changed, or another booking has the same first {length} characters in its id and this one has to be entered by hand; check it there',
        lateSecond:
            '2 entries carry transaction id {txnId} ({ids}); remove the extra one there first',
        lookupFailed: 'it could not be looked up first ({reason})',
        lookupUnfinished:
            '{reason} while the books at {label} were still being looked through (if this happens every time, they are too large to post from here)',
        mayStillArrive:
            'it was not found there, but an attempt less than {settleMinutes} minutes ago may still arrive; try again in {minutes} min',
        notFinished: 'Not finished at {label}: {reason}.',
        notListedYet: 'the list does not show it yet',
        notSent: 'Not sent to {label}: {reason}.',
        otherInvoiceType:
            'invoice {invoiceId} carries transaction id {txnId} but is of the other type; check it there first',
        paymentNotListedYet:
            'invoice {invoiceId} was paid, but the list does not show the payment yet',
        paymentUnconfirmed:
            'invoice {invoiceId} is there without a confirmed payment: {reason}',
        recheckFailed:
            'invoice {invoiceId} is there, but it could not be checked for a late second one ({reason})',
        requestLimit:
            'the request limit was reached; try again in {minutes} min',
        sameAmountAndLedger:
            'Possible duplicate: entry {externalId} on {date} has the same amount and ledger',
        searchTooWide: 'the search for {text} returned {count} or more entries',
        sentByAnotherRun:
            'Another import sent this booking a moment ago, so it may be posted.',
        severalMutations:
            '{count} entries carry transaction id {txnId} ({ids}); remove the extra ones there first',
        timeLimit: 'the time limit was reached',
        tooManyToCheck:
            '{count} entries fall in {start} to {end}, which is more than can be checked for duplicates',
        unconfirmed:
            'This booking was not confirmed by {label}, so it may be there: {reason}. Post the import again in {minutes} minutes; it is looked up by its id first.',
    },
    profilesReachable:
        '{count, plural, one {# profile} other {# profiles}} found',
    providerMissing: 'No accounting provider registered',
    providerNotRegistered: 'Accounting provider “{provider}” not registered',
    requestTimedOut: 'Request timed out',
    riseAmountUnreadable:
        'Rise CSV payout from {payer} has an unreadable amount "{amount}"',
    riseDateUnreadable:
        'Rise CSV payout from {payer} has an unreadable date "{date}"',
    riseHistoryAmountUnreadable:
        'Rise history payment from {payer} has an unreadable amount "{amount}"',
    riseHistoryDateUnreadable:
        'Rise history payment from {payer} has an unreadable date "{date}"',
    ruleAmountWrong: 'Enter an amount above 0, with at most 2 decimals',
    ruleDateRangeReversed: 'Date-from must not be after date-to',
    ruleNotCreated: 'Could not create rule',
    rulePatternInvalid:
        'This pattern is not valid. Check the brackets and signs',
    rulePatternSlow:
        'The pattern repeats a group that can match in more than one way, such as (a+)+ or (a|b)+, which can stall an import. Repeat a character class such as [ab]+ instead, or remove the repetition.',
    runChanged: 'The import changed while you were editing. Try again.',
    runInterrupted:
        'This import stopped while it was posting, so this booking may be posted. Continue the import first.',
    runLog: {
        allPosted: 'Every booking of this import was already posted.',
        alreadyPosting:
            'This import or another one is being posted right now. Try again when it is finished.',
        apiFetchFailed:
            'The transactions of {label} could not be read: {reason}',
        apiFetchStarted: 'Reading the transactions of {label}…',
        apiReturned:
            '{label} API returned {count, plural, one {# transaction} other {# transactions}}.',
        apiSourceMissing:
            'The connection “{credentialKind}” has no transactions to read, so it was skipped.',
        bankAccountsMissing:
            'Skipped {skipped, plural, one {# transaction} other {# transactions}}: no bank account configured for {currencies}. Add it under Booking rules.',
        bookingsBuilt:
            '{bookings, plural, one {# booking} other {# bookings}}, {unknowns, plural, one {# unknown counterpart} other {# unknown counterparts}}, {skipped} skipped.',
        connectFailed: 'Could not connect to {label}: {reason}',
        credentialWithoutProvider:
            'The connection “{credentialKind}” has no accounting software.',
        duplicateCheckFailed:
            'Could not check {label} for existing payouts, so nothing was posted: {reason}',
        duplicatePayoutSkipped:
            'Skipped {source} payout of {amount} {currency} on {date} ({merchant}): the same payout is already imported from {keptSource} on {keptDate}.',
        fileParsed:
            '{label} file provided {count, plural, one {# transaction} other {# transactions}}.',
        fileParseFailed: 'The file of {label} could not be read: {reason}',
        fileSourceMissing:
            'The connection “{credentialKind}” cannot read files, so it was skipped.',
        fxSkipped:
            'There is nothing to convert, so no exchange rates were loaded.',
        nothingToPost: 'No bookings to post.',
        noTransactions: 'No transactions found.',
        notRecorded:
            'Posted to {label} as {externalId}, but not recorded here. The import stays locked and can be continued after 15 minutes; the booking is looked up by its id first.',
        notSentYet:
            '{count, plural, one {# booking was} other {# bookings were}} not sent yet, because {reason}. Post the import again to continue.',
        otherConnection:
            'This import was made for a different accounting connection. Start a new import for the active connection.',
        possibleDuplicate:
            'Possible duplicate: {label} already has entry {externalId} on {date} for the same amount and ledger. Not posted.',
        postingStarted:
            'Posting {count, plural, one {# booking} other {# bookings}} to {label}…',
        providerNotRegistered:
            'Accounting provider “{provider}” not registered.',
        ratesFetchFailed: 'The exchange rates could not be loaded: {reason}',
        ratesFetchStarted:
            'Loading exchange rates from {start} to {end} for {currencies}',
        runNotFound: 'The import was not found.',
        runStopped: 'the import stopped',
        transactionsCollected: 'Total transactions: {total}',
        transactionsDeduplicated:
            'Total transactions: {total} ({duplicates, plural, one {# duplicate payout} other {# duplicate payouts}} skipped)',
    },
    runNotCreated: 'The import could not be saved',
    runNotFound: 'Import not found',
    secretTooShort: 'Enter the token, at least {min, number} characters',
    sourceMissing: 'The connection “{label}” has no transactions',
    streamOpenFailed:
        'The connection could not be opened ({status}). Try again',
    testProviderNotRegistered: 'Provider {provider} not registered',
    wiseProfileMissing:
        'Pick a profile for your Wise connection under Connections.',
    wiseTimedOut: 'Wise took too long to answer',
    wiseUnavailable:
        '{status, select, 401 {Wise refused the token. Add a new one under Connections} 403 {Wise refused the token. Add a new one under Connections} other {Wise cannot be reached right now ({status}). Try again later}}',
} as const;
