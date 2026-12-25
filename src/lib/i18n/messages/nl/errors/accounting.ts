import { type accountingErrorMessages } from '~/lib/i18n/messages/en/errors/accounting';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountingErrorMessages: Translated<
    typeof accountingErrorMessages
> = {
    accountingUnreachable:
        'Koppeling "{label}" kan geen boekhoudpakket bereiken',
    amountRangeReversed:
        'Het minimumbedrag mag niet hoger zijn dan het maximumbedrag',
    bookingLock: {
        posted: 'Deze boeking is al geboekt, dus een wijziging hier komt niet in het boekhoudpakket terecht. Pas de boeking daar aan.',
        posting: 'Deze run wordt nu geboekt.',
        uncertain:
            'Deze boeking is misschien al geboekt, dus een wijziging hier komt mogelijk niet in het boekhoudpakket terecht. Verstuur eerst de run opnieuw.',
    },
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
    eboekhoudenKeyRefused:
        'e-Boekhouden weigert de sleutel. Voeg een nieuwe toe bij Koppelingen',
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
    metaFieldRequired:
        '{field, select, moneybirdAdministration {Administratie} wiseProfile {Profiel} other {{field}}} is verplicht',
    moneybirdAdministrationMissing:
        'Voor Moneybird is een administrationId nodig',
    moneybirdFailed: 'Moneybird gaf een fout (status {status}): {reason}',
    optionsNotLoaded: 'De opties konden niet worden geladen',
    payerMissing:
        'De CSV van Plane.com heeft geen betaler: kies welke firm deze export heeft betaald',
    posting: {
        contactFailed:
            'het contact kon niet worden gevonden of toegevoegd ({reason})',
        extraPayments:
            'factuur {invoiceId} heeft {count} betalingen; verwijder daar eerst de dubbele',
        knownReference:
            'een mutatie daar heeft dit betalingskenmerk al: deze boeking is waarschijnlijk geboekt en de omschrijving is gewijzigd; controleer het daar',
        knownReferenceStart:
            'een mutatie daar heeft dit betalingskenmerk al: ofwel deze boeking is waarschijnlijk geboekt en de omschrijving is gewijzigd, ofwel een andere boeking heeft dezelfde eerste {length} tekens in de id en moet je deze met de hand invoeren; controleer het daar',
        lateSecond:
            '2 mutaties hebben transactie-id {txnId} ({ids}); verwijder daar eerst de dubbele',
        lookupFailed: 'de boeking kon niet eerst worden opgezocht ({reason})',
        lookupUnfinished:
            '{reason} terwijl de boekhouding in {label} nog werd doorzocht (als dit elke keer gebeurt, is die te groot om van hieruit te boeken)',
        mayStillArrive:
            'de boeking is daar niet gevonden, maar een poging van minder dan {settleMinutes} minuten geleden kan nog aankomen; probeer het over {minutes} min opnieuw',
        notFinished: 'Niet afgerond in {label}: {reason}.',
        notListedYet: 'de lijst toont de factuur nog niet',
        notSent: 'Niet verstuurd naar {label}: {reason}.',
        otherInvoiceType:
            'factuur {invoiceId} heeft transactie-id {txnId}, maar is van het andere type; controleer die daar eerst',
        paymentNotListedYet:
            'factuur {invoiceId} is betaald, maar de lijst toont de betaling nog niet',
        paymentUnconfirmed:
            'factuur {invoiceId} staat daar zonder bevestigde betaling: {reason}',
        recheckFailed:
            'factuur {invoiceId} staat daar, maar er kon niet worden gecontroleerd of er later nog een tweede is aangekomen ({reason})',
        requestLimit:
            'de limiet voor verzoeken is bereikt; probeer het over {minutes} min opnieuw',
        sameAmountAndLedger:
            'Mogelijk dubbel: mutatie {externalId} op {date} heeft hetzelfde bedrag en dezelfde grootboekrekening',
        searchTooWide: 'zoeken naar {text} gaf {count} of meer mutaties terug',
        sentByAnotherRun:
            'Een andere run heeft deze boeking zojuist verstuurd, dus die is misschien geboekt.',
        severalMutations:
            '{count} mutaties hebben transactie-id {txnId} ({ids}); verwijder daar eerst de dubbele',
        timeLimit: 'de tijdslimiet van één run is bereikt',
        tooManyToCheck:
            'er vallen {count} mutaties tussen {start} en {end}, en dat zijn er te veel om op dubbele boekingen te controleren',
        unconfirmed:
            '{label} heeft deze boeking niet bevestigd, dus die staat er misschien al: {reason}. Verstuur de run over {minutes} minuten opnieuw; de boeking wordt eerst op id opgezocht.',
    },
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
    rulePatternSlow:
        'De zoektekst herhaalt een groep die op meer dan één manier kan passen, zoals (a+)+ of (a|b)+, en dat kan een import laten vastlopen. Herhaal in plaats daarvan een tekenklasse zoals [ab]+, of haal de herhaling weg.',
    runChanged:
        'De run is gewijzigd terwijl je aan het bewerken was. Probeer het opnieuw.',
    runInterrupted:
        'Deze run is onderbroken tijdens het boeken, dus de boekingen zijn misschien geboekt. Ga eerst verder met de run.',
    runLog: {
        allPosted: 'Elke boeking van deze run was al geboekt.',
        alreadyPosting:
            'Deze run of een andere run wordt nu geboekt. Probeer het opnieuw als die klaar is.',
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
        notRecorded:
            'Geboekt in {label} als {externalId}, maar hier niet vastgelegd. De run blijft vergrendeld en je kunt er na 15 minuten mee verder; de boeking wordt eerst op id opgezocht.',
        notSentYet:
            '{count, plural, one {# boeking is} other {# boekingen zijn}} nog niet verstuurd, want {reason}. Verstuur de run opnieuw om verder te gaan.',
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
        runStopped: 'de run is gestopt',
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
        'De verbinding kon niet worden geopend ({status}). Probeer het opnieuw',
    testProviderNotRegistered: 'Pakket {provider} is niet geregistreerd',
    wiseProfileMissing:
        'Kies bij Koppelingen een profiel voor je Wise-koppeling.',
    wiseTimedOut: 'Wise reageerde niet op tijd',
    wiseUnavailable:
        '{status, select, 401 {Wise weigert de sleutel. Voeg een nieuwe toe bij Koppelingen} 403 {Wise weigert de sleutel. Voeg een nieuwe toe bij Koppelingen} other {Wise is nu niet bereikbaar ({status}). Probeer het later opnieuw}}',
};
