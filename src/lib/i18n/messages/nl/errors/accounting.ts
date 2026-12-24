import { type accountingErrorMessages } from '~/lib/i18n/messages/en/errors/accounting';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountingErrorMessages: Translated<
    typeof accountingErrorMessages
> = {
    accountingUnreachable:
        'Koppeling "{label}" kan geen boekhoudpakket bereiken',
    amountRangeReversed:
        'Het minimumbedrag mag niet hoger zijn dan het maximumbedrag',
    bookingLocked:
        'Boeking "{txnId}" kan niet worden bewerkt in een run met status "{status, select, failed {mislukt} partial {deels geboekt} planned {gepland} posted {geboekt} posting {wordt geboekt} other {{status}}}"',
    bookingNotUpdated: 'De boeking kon niet worden bijgewerkt',
    credentialKindUnknown: 'Onbekend type koppeling "{kind}"',
    credentialNotFound: 'Koppeling niet gevonden',
    credentialNotSaved: 'De koppeling kon niet worden opgeslagen',
    credentialSecretMissing:
        '"{label}" heeft geen geheime sleutel om te testen',
    credentialUntestable: 'Er is geen test voor "{label}"',
    credentialWithoutSecret:
        'Het type koppeling "{kind}" heeft geen geheime sleutel om hier te gebruiken',
    csvColumnMissing: 'In de CSV van {label} ontbreekt de kolom "{column}"',
    currencyUnknown: 'Geen bekende ISO 4217-valutacode',
    dateRangeReversed: 'De einddatum mag niet voor de startdatum liggen',
    duplicateCheckTooLarge:
        'Er vallen {count} mutaties tussen {start} en {end}. Dat zijn er te veel om op dubbele boekingen te controleren. Boek een kortere periode.',
    duplicateMutationPages:
        'eBoekhouden gaf dubbele mutaties terug op de opgevraagde pagina’s.',
    ecbCurrencyMissing: 'Geen ECB-koersen geladen voor valuta {currency}',
    ecbRateMissing: 'Geen ECB-koers beschikbaar op of voor {date}',
    ecbTimedOut: 'De ECB reageerde niet op tijd',
    ecbUnavailable: 'Ophalen bij de ECB mislukt: {status} {statusText}',
    fieldLoaderMissing:
        'Voor {label}.{field} kunnen geen opties worden geladen',
    fieldNotSelect: 'Veld "{field}" is geen keuzelijst bij {label}',
    groupingTooFine: 'Kies een grotere groepering voor deze periode.',
    historyUnavailable:
        'De mutatiegeschiedenis kon niet uit het boekhoudpakket worden geladen.',
    importFailed: 'De import is mislukt.',
    ledgerMovementsUnavailable:
        'De grootboekmutaties konden niet uit het boekhoudpakket worden geladen.',
    ledgerMovementsUnsupported:
        'Dit boekhoudpakket geeft geen grootboekmutaties door.',
    ledgersReachable:
        '{count, plural, one {# grootboekrekening} other {# grootboekrekeningen}} bereikbaar',
    moneybirdAdministrationMissing:
        'Voor Moneybird is een administrationId nodig',
    moneybirdFailed: 'Moneybird gaf een fout (status {status}): {reason}',
    optionsNotLoaded: 'De opties konden niet worden geladen',
    payerMissing:
        'De CSV van Plane.com heeft geen betaler: kies welke firm deze export heeft betaald',
    profilesReachable:
        '{count, plural, one {# profiel} other {# profielen}} bereikbaar',
    providerMissing: 'Er is geen boekhoudpakket geregistreerd',
    providerNotRegistered: 'Boekhoudpakket "{provider}" is niet geregistreerd',
    requestTimedOut: 'Het verzoek duurde te lang',
    riseAmountUnreadable:
        'De payout van {payer} in de Rise-CSV heeft een onleesbaar bedrag "{amount}"',
    riseDateUnreadable:
        'De payout van {payer} in de Rise-CSV heeft een onleesbare datum "{date}"',
    riseHistoryAmountUnreadable:
        'De betaling van {payer} in de Rise-geschiedenis heeft een onleesbaar bedrag "{amount}"',
    riseHistoryDateUnreadable:
        'De betaling van {payer} in de Rise-geschiedenis heeft een onleesbare datum "{date}"',
    ruleDateRangeReversed: 'De begindatum mag niet na de einddatum liggen',
    ruleNotCreated: 'De regel kon niet worden aangemaakt',
    rulePatternInvalid: 'De zoektekst is geen geldige reguliere expressie',
    runLog: {
        alreadyPosting: 'Deze run wordt al geboekt.',
        apiFetchFailed: '{label}-API ophalen mislukt: {reason}',
        apiFetchStarted: 'Transacties van {label} ophalen via de API…',
        apiReturned:
            '{label}-API gaf {count, plural, one {# transactie} other {# transacties}} terug.',
        apiSourceMissing:
            'Geen API-bron geregistreerd voor type koppeling "{credentialKind}"; overgeslagen.',
        bankAccountsMissing:
            '{skipped, plural, one {# transactie} other {# transacties}} overgeslagen: geen bankrekening ingesteld voor {currencies}. Voeg die toe onder Boekingsregels.',
        bookingsBuilt:
            '{bookings, plural, one {# boeking} other {# boekingen}}, {unknowns, plural, one {# onbekende tegenpartij} other {# onbekende tegenpartijen}}, {skipped} overgeslagen.',
        connectFailed: 'Kan geen verbinding maken met {label}: {reason}',
        credentialWithoutProvider:
            'Aan type koppeling "{credentialKind}" hangt geen boekhoudpakket.',
        duplicateCheckFailed:
            'Kan {label} niet controleren op bestaande payouts, dus er is niets geboekt: {reason}',
        duplicatePayoutSkipped:
            'Payout uit {source} van {amount} {currency} op {date} ({merchant}) overgeslagen: dezelfde payout is al geïmporteerd uit {keptSource} op {keptDate}.',
        fileParsed:
            'Bestand van {label} bevat {count, plural, one {# transactie} other {# transacties}}.',
        fileParseFailed: 'Bestand van {label} lezen mislukt: {reason}',
        fileSourceMissing:
            'Geen bestandsbron geregistreerd voor type koppeling "{credentialKind}"; overgeslagen.',
        fxSkipped:
            'Geen boekbare transacties in de periode; wisselkoersen niet opgehaald.',
        nothingToPost: 'Geen boekingen om te boeken.',
        noTransactions: 'Geen transacties gevonden.',
        otherConnection:
            'Deze run is gepland voor een andere boekhoudkoppeling. Plan een nieuwe run voor de actieve koppeling.',
        possibleDuplicate:
            'Mogelijk dubbel: {label} heeft al mutatie {externalId} op {date} voor hetzelfde bedrag en dezelfde grootboekrekening. Niet geboekt.',
        postingStarted:
            '{count, plural, one {# mutatie} other {# mutaties}} boeken in {label}…',
        providerNotRegistered:
            'Boekhoudpakket "{provider}" is niet geregistreerd.',
        ratesFetchFailed: 'ECB-koersen ophalen mislukt: {reason}',
        ratesFetchStarted:
            'ECB-koersen ophalen {start} → {end} voor {currencies}',
        runNotFound: 'Run {runId} niet gevonden.',
        transactionsCollected: 'Totaal transacties: {total}',
        transactionsDeduplicated:
            'Totaal transacties: {total} ({duplicates, plural, one {# dubbele payout} other {# dubbele payouts}} overgeslagen)',
    },
    runNotCreated: 'De run kon niet worden aangemaakt',
    runNotFound: 'Run niet gevonden',
    secretTooShort:
        'De geheime sleutel moet minstens {min, number} tekens lang zijn',
    sourceMissing: 'Koppeling "{label}" heeft geen transactiebron',
    streamOpenFailed:
        'De verbinding kon niet worden geopend: {status} {statusText}',
    testProviderNotRegistered: 'Pakket {provider} is niet geregistreerd',
    wiseProfileMissing:
        'De Wise-koppeling mist een profileId. Open Koppelingen en kies een profiel.',
    wiseTimedOut: 'Wise reageerde niet op tijd',
    wiseUnavailable: 'Wise GET {path} is mislukt: {status} {statusText}',
};
