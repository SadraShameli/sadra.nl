export const accountingErrorMessages = {
    accountingUnreachable:
        'Credential "{label}" cannot reach an accounting backend',
    amountRangeReversed: 'Minimum amount must not exceed maximum amount',
    bookingLock: {
        posted: 'This booking is already posted, so an edit here would not reach the accounting backend. Change it there.',
        posting: 'This run is being posted right now.',
        uncertain:
            'This booking may already be posted, so an edit here might not reach the accounting backend. Send the run again first.',
    },
    bookingNotUpdated: 'Could not update booking',
    credentialKindUnknown: 'Unknown credential kind "{kind}"',
    credentialNotFound: 'Credential not found',
    credentialNotSaved: 'Could not save credential',
    credentialSecretMissing: '"{label}" has no secret to test',
    credentialUntestable: 'No test implementation for "{label}"',
    credentialWithoutSecret:
        'Credential kind "{kind}" has no secret to use here',
    csvColumnMissing: '{label} CSV is missing expected column "{column}"',
    currencyUnknown: 'Not a known ISO 4217 currency code',
    dateRangeReversed: 'End date must be on or after the start date',
    duplicateCheckTooLarge:
        '{count} mutations fall in {start} to {end}, which is more than can be checked for duplicates. Post a shorter date range.',
    duplicateMutationPages:
        'eBoekhouden returned duplicate mutations across the requested pages.',
    eboekhoudenKeyRefused:
        'e-Boekhouden refused the key. Add a new one under Connections',
    ecbCurrencyMissing: 'No ECB rates loaded for currency {currency}',
    ecbRateMissing: 'No ECB rate available on or before {date}',
    ecbTimedOut: 'ECB request timed out',
    ecbUnavailable: 'ECB fetch failed: {status} {statusText}',
    fieldLoaderMissing: 'No options loader registered for {label}.{field}',
    fieldNotSelect: 'Field "{field}" is not a select on {label}',
    groupingTooFine: 'Choose a larger grouping for this date range.',
    historyUnavailable:
        'Could not load mutation history from the accounting provider.',
    importFailed: 'The import failed.',
    ledgerMovementsUnavailable:
        'Could not load ledger movements from the accounting provider.',
    ledgerMovementsUnsupported:
        'This accounting provider does not expose ledger movements.',
    ledgersReachable:
        '{count, plural, one {# ledger} other {# ledgers}} reachable',
    metaFieldRequired:
        '{field, select, moneybirdAdministration {Administration} wiseProfile {Profile} other {{field}}} is required',
    moneybirdAdministrationMissing:
        'MoneybirdClient requires an administrationId',
    moneybirdFailed: 'Moneybird API error (status={status}): {reason}',
    optionsNotLoaded: 'Could not load options',
    payerMissing:
        'Plane.com CSV has no payer: pick which firm paid this export',
    posting: {
        contactFailed: 'its contact could not be found or added ({reason})',
        extraPayments:
            'invoice {invoiceId} has {count} payments; remove the extra ones there first',
        knownReference:
            'a mutation there already has this payment reference: this booking is probably posted and its description was changed; check it there',
        knownReferenceStart:
            'a mutation there already has this payment reference: either this booking is probably posted and its description was changed, or another booking has the same first {length} characters in its id and this one has to be entered by hand; check it there',
        lateSecond:
            '2 mutations carry transaction id {txnId} ({ids}); remove the extra one there first',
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
            'Possible duplicate: mutation {externalId} on {date} has the same amount and ledger',
        searchTooWide:
            'the search for {text} returned {count} or more mutations',
        sentByAnotherRun:
            'Another run sent this booking a moment ago, so it may be posted.',
        severalMutations:
            '{count} mutations carry transaction id {txnId} ({ids}); remove the extra ones there first',
        timeLimit: 'the time limit of one run was reached',
        tooManyToCheck:
            '{count} mutations fall in {start} to {end}, which is more than can be checked for duplicates',
        unconfirmed:
            '{label} did not confirm this booking, so it may be there: {reason}. Send the run again in {minutes} minutes; it is looked up by its id first.',
    },
    profilesReachable:
        '{count, plural, one {# profile} other {# profiles}} reachable',
    providerMissing: 'No accounting provider registered',
    providerNotRegistered: 'Accounting provider "{provider}" not registered',
    requestTimedOut: 'Request timed out',
    riseAmountUnreadable:
        'Rise CSV payout from {payer} has an unreadable amount "{amount}"',
    riseDateUnreadable:
        'Rise CSV payout from {payer} has an unreadable date "{date}"',
    riseHistoryAmountUnreadable:
        'Rise history payment from {payer} has an unreadable amount "{amount}"',
    riseHistoryDateUnreadable:
        'Rise history payment from {payer} has an unreadable date "{date}"',
    ruleDateRangeReversed: 'Date-from must not be after date-to',
    ruleNotCreated: 'Could not create rule',
    rulePatternInvalid: 'Match is not a valid regular expression',
    rulePatternSlow:
        'Match repeats a group that can match in more than one way, such as (a+)+ or (a|b)+, which can stall an import. Repeat a character class such as [ab]+ instead, or remove the repetition.',
    runChanged: 'The run changed while you were editing. Try again.',
    runInterrupted:
        'This run was interrupted while posting, so its bookings may be posted. Continue the run first.',
    runLog: {
        allPosted: 'Every booking of this run was already posted.',
        alreadyPosting:
            'This run or another run is being posted right now. Try again when it is finished.',
        apiFetchFailed: '{label} API fetch failed: {reason}',
        apiFetchStarted: 'Fetching {label} transactions via API…',
        apiReturned:
            '{label} API returned {count, plural, one {# transaction} other {# transactions}}.',
        apiSourceMissing:
            'No API source registered for credential kind "{credentialKind}"; skipping.',
        bankAccountsMissing:
            'Skipped {skipped, plural, one {# transaction} other {# transactions}}: no bank account configured for {currencies}. Add it under Booking rules.',
        bookingsBuilt:
            '{bookings, plural, one {# booking} other {# bookings}}, {unknowns, plural, one {# unknown counterpart} other {# unknown counterparts}}, {skipped} skipped.',
        connectFailed: 'Could not connect to {label}: {reason}',
        credentialWithoutProvider:
            'Credential kind "{credentialKind}" has no accounting provider attached.',
        duplicateCheckFailed:
            'Could not check {label} for existing payouts, so nothing was posted: {reason}',
        duplicatePayoutSkipped:
            'Skipped {source} payout of {amount} {currency} on {date} ({merchant}): the same payout is already imported from {keptSource} on {keptDate}.',
        fileParsed:
            '{label} file provided {count, plural, one {# transaction} other {# transactions}}.',
        fileParseFailed: '{label} file parse failed: {reason}',
        fileSourceMissing:
            'No file source registered for credential kind "{credentialKind}"; skipping.',
        fxSkipped: 'No bookable transactions in range; skipping FX fetch.',
        nothingToPost: 'No bookings to post.',
        noTransactions: 'No transactions found.',
        notRecorded:
            'Posted to {label} as {externalId}, but not recorded here. The run stays locked and can be continued after 15 minutes; the booking is looked up by its id first.',
        notSentYet:
            '{count, plural, one {# booking was} other {# bookings were}} not sent yet, because {reason}. Send the run again to continue.',
        otherConnection:
            'This run was planned for a different accounting connection. Plan a new run for the active connection.',
        possibleDuplicate:
            'Possible duplicate: {label} already has mutation {externalId} on {date} for the same amount and ledger. Not posted.',
        postingStarted:
            'Posting {count, plural, one {# mutation} other {# mutations}} to {label}…',
        providerNotRegistered:
            'Accounting provider "{provider}" not registered.',
        ratesFetchFailed: 'ECB rate fetch failed: {reason}',
        ratesFetchStarted:
            'Fetching ECB rates {start} → {end} for {currencies}',
        runNotFound: 'Run {runId} not found.',
        runStopped: 'the run stopped',
        transactionsCollected: 'Total transactions: {total}',
        transactionsDeduplicated:
            'Total transactions: {total} ({duplicates, plural, one {# duplicate payout} other {# duplicate payouts}} skipped)',
    },
    runNotCreated: 'Could not create accounting run',
    runNotFound: 'Run not found',
    secretTooShort: 'Secret must be at least {min, number} characters',
    sourceMissing: 'Credential "{label}" has no transaction source',
    streamOpenFailed:
        'The connection could not be opened ({status}). Try again',
    testProviderNotRegistered: 'Provider {provider} not registered',
    wiseProfileMissing:
        'Pick a profile for your Wise connection under Connections.',
    wiseTimedOut: 'Wise took too long to answer',
    wiseUnavailable:
        '{status, select, 401 {Wise refused the token. Add a new one under Connections} 403 {Wise refused the token. Add a new one under Connections} other {Wise cannot be reached right now ({status}). Try again later}}',
} as const;
