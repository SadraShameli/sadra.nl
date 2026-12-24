export const accountingErrorMessages = {
    accountingUnreachable:
        'Credential "{label}" cannot reach an accounting backend',
    amountRangeReversed: 'Minimum amount must not exceed maximum amount',
    bookingLocked:
        'Cannot edit booking "{txnId}" on a run with status "{status, select, failed {failed} partial {partial} planned {planned} posted {posted} posting {posting} other {{status}}}"',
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
    moneybirdAdministrationMissing:
        'MoneybirdClient requires an administrationId',
    moneybirdFailed: 'Moneybird API error (status={status}): {reason}',
    optionsNotLoaded: 'Could not load options',
    payerMissing:
        'Plane.com CSV has no payer: pick which firm paid this export',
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
    runLog: {
        alreadyPosting: 'This run is already being posted.',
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
        transactionsCollected: 'Total transactions: {total}',
        transactionsDeduplicated:
            'Total transactions: {total} ({duplicates, plural, one {# duplicate payout} other {# duplicate payouts}} skipped)',
    },
    runNotCreated: 'Could not create accounting run',
    runNotFound: 'Run not found',
    secretTooShort: 'Secret must be at least {min, number} characters',
    sourceMissing: 'Credential "{label}" has no transaction source',
    streamOpenFailed: 'Stream open failed: {status} {statusText}',
    testProviderNotRegistered: 'Provider {provider} not registered',
    wiseProfileMissing:
        'Wise credential is missing profileId. Open Connections and pick a profile.',
    wiseTimedOut: 'Wise request timed out',
    wiseUnavailable: 'Wise GET {path} failed: {status} {statusText}',
} as const;
