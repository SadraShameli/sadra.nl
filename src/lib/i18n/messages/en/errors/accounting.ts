export const accountingErrorMessages = {
    accountingUnreachable:
        'The connection “{label}” has no accounting software',
    amountRangeReversed: '“Amount from” must not be higher than “Amount to”',
    answer: {
        inOwnWords: '{refusal} {label} says: “{answer}”.',
        keyRefused:
            '{label} refused the key. Edit the connection and fill in a new key.',
        ledgerBlocked:
            'This ledger account is blocked in {label}. Choose another ledger account.',
        notAccepted:
            '{label} did not accept this. Check the ledger account, the VAT code, the date and the amount.',
        requestRefused: '{label} did not accept this request.',
        unavailable: '{label} cannot be reached right now. Try again later.',
    },
    bookingLock: {
        posted: 'Already posted. Change it in your accounting software.',
        posting: 'This import is being posted right now.',
        uncertain:
            'This booking may already be posted. Post the import again first.',
    },
    bookingNotUpdated: 'The booking could not be changed. Try again.',
    choose: {
        currency: 'Choose a currency',
        ledger: 'Choose a ledger',
        vatCode: 'Choose a VAT code',
    },
    credentialKindUnknown:
        'This kind of connection is not known here: “{kind}”.',
    credentialNotFound: 'Connection not found',
    credentialNotSaved: 'The connection could not be saved. Try again.',
    credentialSecretMissing:
        '“{label}” has no key. Add one to test the connection.',
    credentialUntestable: '“{label}” cannot be tested',
    credentialWithoutSecret:
        'The connection “{kind}” has no key. Add one under Connections.',
    csvColumnMissing:
        'The column “{column}” is missing from the CSV file of {label}.',
    currencyUnknown: 'This currency is not known. Use a code like EUR or USD.',
    dataUnreadable:
        'The data has another form than expected, so it could not be read.',
    dateRangeReversed: 'The end date must not be before the start date',
    duplicateCheckTooLarge:
        '{count} entries fall in {start} to {end}, which is more than can be checked for duplicates. Post a shorter date range.',
    duplicateMutationPages:
        'eBoekhouden gave the same entries twice, so the list is not reliable. Try again.',
    ecbCurrencyMissing:
        'The European Central Bank has no exchange rate for {currency}.',
    ecbRateMissing:
        'The European Central Bank has no exchange rate for {date} or the days before it.',
    ecbTimedOut:
        'The European Central Bank took too long to answer. Try again later.',

    ecbUnavailable:
        'The European Central Bank cannot be reached right now. Try again later.',
    fieldLoaderMissing: 'There is no list of choices for “{field}” of {label}.',
    fieldNotSelect: '“{field}” of {label} has no list of choices.',
    groupingTooFine: 'Choose a larger grouping for this date range.',
    historyUnavailable:
        'The entries could not be loaded from your accounting software. Try again later.',
    importFailed: 'The import failed. Try again.',
    keyUnreadable:
        'The stored key could not be opened. Edit the connection and fill in a new key.',
    ledgerMovementsUnavailable:
        'The ledger movements could not be loaded from your accounting software. Try again later.',
    ledgerMovementsUnsupported:
        'This accounting software does not give ledger movements.',
    ledgersReachable: '{count, plural, one {# ledger} other {# ledgers}} found',
    metaFieldRequired:
        '{field, select, moneybirdAdministration {Choose an administration.} wiseProfile {Choose a profile.} other {Fill in “{field}”.}}',
    moneybirdAdministrationMissing:
        'Your Moneybird connection has no administration. Edit the connection and choose one.',
    moneybirdFailed:
        '{status, select, 401 {Moneybird refused the key. Edit the connection and fill in a new key.} 403 {Moneybird refused the key. Edit the connection and fill in a new key.} 408 {Moneybird cannot be reached right now. Try again later.} 500 {Moneybird cannot be reached right now. Try again later.} 502 {Moneybird cannot be reached right now. Try again later.} 503 {Moneybird cannot be reached right now. Try again later.} 504 {Moneybird cannot be reached right now. Try again later.} other {Moneybird did not accept this. Check the ledger account, the VAT code, the date and the amount.}}',
    noAnswer: 'There was no answer. Try again later.',
    optionsNotLoaded: 'The choices could not be loaded. Try again.',
    payerMissing:
        'A file of Plane.com does not say who paid. Choose the firm that paid.',
    posting: {
        contactFailed: 'The contact could not be found or added. {reason}',
        extraPayments:
            'Invoice {invoiceId} has {count} payments. Remove the extra ones there first.',
        knownReference:
            'An entry there already has this payment reference. This booking is probably posted and its description was changed, so check it there.',
        knownReferenceStart:
            'An entry there already has this payment reference. This booking is probably posted and its description was changed, or another booking starts with the same {length} characters and you have to enter this one by hand. Check it there.',
        lateSecond:
            '2 entries have the reference {txnId} ({ids}). Remove the extra one there first.',
        lookupFailed:
            'It could not be checked whether this booking is already there. {reason}',
        lookupUnfinished:
            '{reason} The search for earlier bookings at {label} was not finished. If this happens every time, there are too many entries there to post from here.',
        mayStillArrive:
            'The booking was not found there, but an attempt of less than {settleMinutes} minutes ago may still arrive. Try again in {minutes, plural, one {# minute} other {# minutes}}.',
        notFinished: 'Not finished at {label}. {reason}',
        notListedYet:
            'The list does not show the invoice yet. Try again later.',
        notSent: 'Not posted to {label} in this attempt. {reason}',
        otherInvoiceType:
            'Invoice {invoiceId} has the reference {txnId}, but it is of the other kind. Check it there first.',
        paymentNotListedYet:
            'Invoice {invoiceId} was paid, but the list does not show the payment yet. Try again later.',
        paymentUnconfirmed:
            'Invoice {invoiceId} is there, but its payment is not confirmed. {reason}',
        recheckFailed:
            'Invoice {invoiceId} is there, but it could not be checked whether a second one arrived later. {reason}',
        refused: 'Not posted to {label}. {reason}',
        requestLimit:
            'Too many requests in a short time. Try again in {minutes, plural, one {# minute} other {# minutes}}.',
        sameAmountAndLedger:
            'Possible duplicate: entry {externalId} on {date} has the same amount and ledger account.',
        searchTooWide:
            'The search for “{text}” gave {count} or more entries, too many to check.',
        sentByAnotherRun:
            'Another import sent this booking a moment ago, so it may be posted.',
        severalMutations:
            '{count} entries have the reference {txnId} ({ids}). Remove the extra ones there first.',
        timeLimit: 'The time for one attempt was over.',
        tooManyToCheck:
            'There are {count} entries from {start} to {end}, too many to check for duplicates.',
        unconfirmed:
            'This booking was not confirmed by {label}, so it may be there. {reason} Post the import again in {minutes} minutes; first it is checked whether the booking is already there.',
    },
    postingConnectionLost:
        'The connection was lost, so some bookings may already be posted. Check your internet and reload this page before you post again.',
    profilesReachable:
        '{count, plural, one {# profile} other {# profiles}} found',
    providerMissing: 'This connection has no accounting software.',
    providerNotRegistered:
        'This accounting software is not known here: “{provider}”.',
    refundOut: 'A refund is money that comes in. Choose the direction “In”.',
    requestTimedOut: 'The answer took too long. Try again later.',
    riseAmountUnreadable:
        'The amount “{amount}” of the payout from {payer} cannot be read in the file of Rise.',
    riseDateUnreadable:
        'The date “{date}” of the payout from {payer} cannot be read in the file of Rise.',
    riseHistoryAmountUnreadable:
        'The amount “{amount}” of the payment from {payer} cannot be read in the history of Rise.',
    riseHistoryDateUnreadable:
        'The date “{date}” of the payment from {payer} cannot be read in the history of Rise.',
    ruleAmountWrong: 'Enter an amount above 0, with at most 2 decimals',
    ruleDateRangeReversed: 'The end date must not be before the start date',
    ruleNotCreated: 'The rule could not be added. Try again.',
    rulePatternInvalid:
        'This pattern is not valid. Check the brackets and signs',
    rulePatternSlow:
        'This pattern can stall an import, because it repeats a group that fits in more than one way, such as (a+)+. Use a set like [ab]+ instead, or remove the repetition.',
    runChanged: 'The import changed while you were editing. Try again.',
    runInterrupted:
        'This import stopped while it was posting, so this booking may be posted. Continue the import first.',
    runLog: {
        allPosted: 'Every booking of this import was already posted.',
        alreadyPosting:
            'This import or another one is being posted right now. Try again when it is finished.',
        apiFetchFailed:
            'The transactions of {label} could not be read. {reason}',
        apiFetchStarted: 'Reading the transactions of {label}…',
        apiReturned:
            '{count, plural, one {# transaction} other {# transactions}} read from {label}.',
        apiSourceGone:
            'A chosen source does not exist any more, so its transactions were not read. Reload this page.',
        apiSourceMissing:
            'The connection “{credentialKind}” has no transactions to read, so it was skipped.',
        bankAccountsMissing:
            'Skipped {skipped, plural, one {# transaction} other {# transactions}}: no bank account configured for {currencies}. Add it under Booking rules.',
        bookingsBuilt:
            '{bookings, plural, one {# booking} other {# bookings}}, {unknowns, plural, one {# unknown counterpart} other {# unknown counterparts}}, {skipped} skipped.',
        connectFailed:
            'No connection with {label}, so this attempt posted no bookings. What was already posted stays posted. {reason}',
        credentialWithoutProvider:
            'The connection “{credentialKind}” has no accounting software.',
        duplicateCheckFailed:
            'Nothing was posted, because {label} could not be checked for payouts that are already there. {reason}',
        duplicatePayoutSkipped:
            'Skipped {source} payout of {amount} {currency} on {date} ({merchant}): the same payout is already imported from {keptSource} on {keptDate}.',
        fileParsed:
            '{label} file provided {count, plural, one {# transaction} other {# transactions}}.',
        fileParseFailed: 'The file of {label} could not be read. {reason}',
        fileSourceGone:
            'A chosen source for a file does not exist any more, so its file was not read. Reload this page.',
        fileSourceMissing:
            'The connection “{credentialKind}” cannot read files, so it was skipped.',
        fxSkipped:
            'There is nothing to convert, so no exchange rates were loaded.',
        nothingToPost: 'No bookings to post.',
        noTransactions: 'No transactions found.',
        notRecorded:
            'Posted to {label} as {externalId}, but that could not be saved here. You can continue this import after 15 minutes; first it is checked whether the booking is already there.',
        notSentYet:
            '{count, plural, one {# booking was} other {# bookings were}} not posted yet. {reason} Post the import again to continue.',
        otherConnection:
            'This import was made for a different accounting connection. Start a new import for the active connection.',
        possibleDuplicate:
            'Possible duplicate: {label} already has entry {externalId} on {date} for the same amount and ledger. Not posted.',
        postingStarted:
            'Posting {count, plural, one {# booking} other {# bookings}} to {label}…',
        providerNotRegistered:
            'This accounting software is not known here: “{provider}”.',
        ratesFetchFailed:
            'The exchange rates could not be loaded, so nothing was imported. {reason}',
        ratesFetchStarted:
            'Loading exchange rates from {start} to {end} for {currencies}',
        runNotFound: 'The import was not found.',
        runStopped: 'The import stopped.',
        transactionsCollected: 'Total transactions: {total}',
        transactionsDeduplicated:
            'Total transactions: {total} ({duplicates, plural, one {# duplicate payout} other {# duplicate payouts}} skipped)',
    },
    runNotCreated: 'The import could not be saved. Try again.',
    runNotFound: 'This import was not found.',
    secretTooShort: 'Enter the key, at least {min, number} characters',
    sourceMissing: 'The connection “{label}” has no transactions',
    streamOpenFailed: 'The connection could not be opened. Try again.',
    streamRefused: {
        connection:
            'This connection does not exist any more or has no key. Check it under Connections.',
        signedOut:
            'You are not logged in any more, or this account may not do this. Log in again.',
        tooOften:
            'You did this too many times in the past hour. Try again in an hour.',
    },
    testProviderNotRegistered:
        'This accounting software is not known here: “{provider}”.',
    unexpected:
        'Something unexpected went wrong. Reload the page and try again.',
    wiseProfileMissing:
        'Your Wise connection has no profile. Edit the connection and choose one.',
    wiseRequestRefused:
        'Wise did not accept this request. Edit the connection and choose the profile again.',
    wiseTimedOut: 'Wise took too long to answer. Try again later.',
    wiseUnavailable:
        '{status, select, 401 {Wise refused the key. Edit the connection and fill in a new key.} 403 {Wise refused the key. Edit the connection and fill in a new key.} other {Wise cannot be reached right now. Try again later.}}',
} as const;
