import { type accountingErrorMessages } from '~/lib/i18n/messages/en/errors/accounting';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountingErrorMessages: Translated<
    typeof accountingErrorMessages
> = {
    accountingUnreachable: 'De koppeling “{label}” heeft geen boekhoudpakket',
    amountRangeReversed: '“Bedrag vanaf” mag niet hoger zijn dan “Bedrag tot”',
    bookingLock: {
        posted: 'Al geboekt. Wijzig de boeking in je boekhoudpakket.',
        posting: 'Deze import wordt nu geboekt.',
        uncertain:
            'Deze boeking is misschien al geboekt. Boek eerst de import opnieuw.',
    },
    bookingNotUpdated: 'De boeking kon niet worden bijgewerkt',
    credentialKindUnknown: 'Onbekend type koppeling “{kind}”',
    credentialNotFound: 'Koppeling niet gevonden',
    credentialNotSaved: 'De koppeling kon niet worden opgeslagen',
    credentialSecretMissing:
        '“{label}” heeft geen geheime sleutel om te testen',
    credentialUntestable: 'Er is geen test voor “{label}”',
    credentialWithoutSecret:
        'Het type koppeling “{kind}” heeft geen geheime sleutel om hier te gebruiken',
    csvColumnMissing: 'In de CSV van {label} ontbreekt de kolom "{column}"',
    currencyUnknown: 'Geen bekende ISO 4217-valutacode',
    dateRangeReversed: 'De einddatum mag niet voor de startdatum liggen',
    duplicateCheckTooLarge:
        'Er vallen {count} mutaties tussen {start} en {end}. Dat zijn er te veel om op dubbele boekingen te controleren. Boek een kortere periode.',
    duplicateMutationPages:
        'eBoekhouden gaf dubbele mutaties terug op de opgevraagde pagina’s.',
    eboekhoudenFailed: 'Fout van eBoekhouden ({code}): {reason}',
    eboekhoudenKeyRefused:
        'Het token is geweigerd door eBoekhouden. Voeg een nieuw token toe bij Koppelingen',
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
        '{count, plural, one {# grootboekrekening} other {# grootboekrekeningen}} gevonden',
    metaFieldRequired:
        '{field, select, moneybirdAdministration {Administratie} wiseProfile {Profiel} other {{field}}} is verplicht',
    moneybirdAdministrationMissing:
        'Voor Moneybird is een administrationId nodig',
    moneybirdFailed: 'Moneybird gaf een fout ({status}): {reason}',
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
            'Een andere import heeft deze boeking zojuist verstuurd, dus die is misschien geboekt.',
        severalMutations:
            '{count} mutaties hebben transactie-id {txnId} ({ids}); verwijder daar eerst de dubbele',
        timeLimit: 'de tijdslimiet is bereikt',
        tooManyToCheck:
            'er vallen {count} mutaties tussen {start} en {end}, en dat zijn er te veel om op dubbele boekingen te controleren',
        unconfirmed:
            'Deze boeking is niet bevestigd door {label}, dus die staat er misschien al: {reason}. Boek de import over {minutes} minuten opnieuw; de boeking wordt eerst op id opgezocht.',
    },
    profilesReachable:
        '{count, plural, one {# profiel} other {# profielen}} gevonden',
    providerMissing: 'Er is geen boekhoudpakket geregistreerd',
    providerNotRegistered: 'Boekhoudpakket “{provider}” is niet geregistreerd',
    requestTimedOut: 'Het verzoek duurde te lang',
    riseAmountUnreadable:
        'De payout van {payer} in de Rise-CSV heeft een onleesbaar bedrag "{amount}"',
    riseDateUnreadable:
        'De payout van {payer} in de Rise-CSV heeft een onleesbare datum "{date}"',
    riseHistoryAmountUnreadable:
        'De betaling van {payer} in de Rise-geschiedenis heeft een onleesbaar bedrag "{amount}"',
    riseHistoryDateUnreadable:
        'De betaling van {payer} in de Rise-geschiedenis heeft een onleesbare datum "{date}"',
    ruleAmountWrong: 'Vul een bedrag boven 0 in, met hoogstens 2 decimalen',
    ruleDateRangeReversed: 'De begindatum mag niet na de einddatum liggen',
    ruleNotCreated: 'De regel kon niet worden aangemaakt',
    rulePatternInvalid:
        'Dit patroon is niet geldig. Controleer de haakjes en tekens',
    rulePatternSlow:
        'Het patroon herhaalt een groep die op meer dan één manier kan passen, zoals (a+)+ of (a|b)+, en dat kan een import laten vastlopen. Herhaal in plaats daarvan een tekenklasse zoals [ab]+, of haal de herhaling weg.',
    runChanged:
        'De import is gewijzigd terwijl je aan het bewerken was. Probeer het opnieuw.',
    runInterrupted:
        'Deze import is tijdens het boeken gestopt, dus deze boeking is misschien geboekt. Ga eerst verder met de import.',
    runLog: {
        allPosted: 'Elke boeking van deze import was al geboekt.',
        alreadyPosting:
            'Deze import of een andere wordt nu geboekt. Probeer het opnieuw als die klaar is.',
        apiFetchFailed:
            'De transacties van {label} konden niet worden gelezen: {reason}',
        apiFetchStarted: 'De transacties van {label} worden gelezen…',
        apiReturned:
            '{label}-API gaf {count, plural, one {# transactie} other {# transacties}} terug.',
        apiSourceMissing:
            'De koppeling “{credentialKind}” heeft geen transacties om te lezen en is overgeslagen.',
        bankAccountsMissing:
            '{skipped, plural, one {# transactie} other {# transacties}} overgeslagen: geen bankrekening ingesteld voor {currencies}. Voeg die toe onder Boekingsregels.',
        bookingsBuilt:
            '{bookings, plural, one {# boeking} other {# boekingen}}, {unknowns, plural, one {# onbekende tegenpartij} other {# onbekende tegenpartijen}}, {skipped} overgeslagen.',
        connectFailed: 'Kan geen verbinding maken met {label}: {reason}',
        credentialWithoutProvider:
            'De koppeling “{credentialKind}” heeft geen boekhoudpakket.',
        duplicateCheckFailed:
            'Kan {label} niet controleren op bestaande payouts, dus er is niets geboekt: {reason}',
        duplicatePayoutSkipped:
            'Payout uit {source} van {amount} {currency} op {date} ({merchant}) overgeslagen: dezelfde payout is al geïmporteerd uit {keptSource} op {keptDate}.',
        fileParsed:
            'Bestand van {label} bevat {count, plural, one {# transactie} other {# transacties}}.',
        fileParseFailed:
            'Het bestand van {label} kon niet worden gelezen: {reason}',
        fileSourceMissing:
            'De koppeling “{credentialKind}” kan geen bestanden lezen en is overgeslagen.',
        fxSkipped:
            'Er is niets om te rekenen, dus er zijn geen wisselkoersen geladen.',
        nothingToPost: 'Geen boekingen om te boeken.',
        noTransactions: 'Geen transacties gevonden.',
        notRecorded:
            'Geboekt in {label} als {externalId}, maar hier niet vastgelegd. De import blijft vergrendeld en je kunt er na 15 minuten mee verder; de boeking wordt eerst op id opgezocht.',
        notSentYet:
            '{count, plural, one {# boeking is} other {# boekingen zijn}} nog niet verstuurd, want {reason}. Boek de import opnieuw om verder te gaan.',
        otherConnection:
            'Deze import is gemaakt voor een andere boekhoudkoppeling. Start een nieuwe import voor de actieve koppeling.',
        possibleDuplicate:
            'Mogelijk dubbel: {label} heeft al mutatie {externalId} op {date} voor hetzelfde bedrag en dezelfde grootboekrekening. Niet geboekt.',
        postingStarted:
            '{count, plural, one {# boeking} other {# boekingen}} boeken in {label}…',
        providerNotRegistered:
            'Boekhoudpakket “{provider}” is niet geregistreerd.',
        ratesFetchFailed:
            'De wisselkoersen konden niet worden geladen: {reason}',
        ratesFetchStarted:
            'Wisselkoersen laden van {start} tot {end} voor {currencies}',
        runNotFound: 'De import is niet gevonden.',
        runStopped: 'de import is gestopt',
        transactionsCollected: 'Totaal transacties: {total}',
        transactionsDeduplicated:
            'Totaal transacties: {total} ({duplicates, plural, one {# dubbele payout} other {# dubbele payouts}} overgeslagen)',
    },
    runNotCreated: 'De import kon niet worden opgeslagen',
    runNotFound: 'Import niet gevonden',
    secretTooShort: 'Vul het token in, minstens {min, number} tekens',
    sourceMissing: 'Koppeling “{label}” heeft geen transactiebron',
    streamOpenFailed:
        'De verbinding kon niet worden geopend ({status}). Probeer het opnieuw',
    testProviderNotRegistered: 'Pakket {provider} is niet geregistreerd',
    wiseProfileMissing:
        'Kies bij Koppelingen een profiel voor je Wise-koppeling.',
    wiseTimedOut: 'Wise reageerde niet op tijd',
    wiseUnavailable:
        '{status, select, 401 {Wise weigert het token. Voeg een nieuw token toe bij Koppelingen} 403 {Wise weigert het token. Voeg een nieuw token toe bij Koppelingen} other {Wise is nu niet bereikbaar ({status}). Probeer het later opnieuw}}',
};
