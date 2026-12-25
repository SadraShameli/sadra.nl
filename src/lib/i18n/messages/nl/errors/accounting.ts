import { type accountingErrorMessages } from '~/lib/i18n/messages/en/errors/accounting';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountingErrorMessages: Translated<
    typeof accountingErrorMessages
> = {
    accountingUnreachable: 'De koppeling “{label}” heeft geen boekhoudpakket',
    amountRangeReversed: '“Min. bedrag” mag niet hoger zijn dan “Max. bedrag”',
    answer: {
        inOwnWords: '{refusal} {label} meldt: “{answer}”.',
        keyRefused:
            '{label} weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.',
        ledgerBlocked:
            'Deze grootboekrekening is geblokkeerd in {label}. Kies een andere grootboekrekening.',
        notAccepted:
            '{label} accepteert dit niet. Controleer de grootboekrekening, de btw-code, de datum en het bedrag.',
        requestRefused: '{label} accepteert dit verzoek niet.',
        unavailable:
            '{label} is nu niet bereikbaar. Probeer het later opnieuw.',
    },
    bookingLock: {
        posted: 'Al geboekt. Wijzig de boeking in je boekhoudpakket.',
        posting: 'Deze import wordt nu geboekt.',
        uncertain:
            'Deze boeking is misschien al geboekt. Boek eerst de import opnieuw.',
    },
    bookingNotUpdated:
        'De boeking kon niet worden gewijzigd. Probeer het opnieuw.',
    choose: {
        currency: 'Kies een valuta',
        ledger: 'Kies een grootboekrekening',
        vatCode: 'Kies een btw-code',
    },
    credentialKindUnknown: 'Dit soort koppeling is hier niet bekend: “{kind}”.',
    credentialNotFound: 'Koppeling niet gevonden',
    credentialNotSaved:
        'De koppeling kon niet worden opgeslagen. Probeer het opnieuw.',
    credentialSecretMissing:
        '“{label}” heeft geen sleutel. Voeg er een toe om de koppeling te testen.',
    credentialUntestable: 'Er is geen test voor “{label}”',
    credentialWithoutSecret:
        'De koppeling “{kind}” heeft geen sleutel. Voeg er een toe bij Koppelingen.',
    csvColumnMissing:
        'In het CSV-bestand van {label} ontbreekt de kolom “{column}”.',
    currencyUnknown:
        'Deze valuta is niet bekend. Gebruik een code zoals EUR of USD.',
    dataUnreadable:
        'De gegevens hebben een andere vorm dan verwacht en konden niet worden gelezen.',
    dateRangeReversed: 'De einddatum mag niet voor de startdatum liggen',
    duplicateCheckTooLarge:
        'Er vallen {count} mutaties tussen {start} en {end}. Dat zijn er te veel om op dubbele boekingen te controleren. Boek een kortere periode.',
    duplicateMutationPages:
        'eBoekhouden gaf dezelfde mutaties twee keer, dus de lijst klopt niet. Probeer het opnieuw.',
    ecbCurrencyMissing:
        'De Europese Centrale Bank heeft geen wisselkoers voor {currency}.',
    ecbRateMissing:
        'De Europese Centrale Bank heeft geen wisselkoers voor {date} of de dagen ervoor.',
    ecbTimedOut:
        'De Europese Centrale Bank reageerde niet op tijd. Probeer het later opnieuw.',

    ecbUnavailable:
        'De Europese Centrale Bank is nu niet bereikbaar. Probeer het later opnieuw.',
    fieldLoaderMissing: 'Er is geen keuzelijst voor “{field}” van {label}.',
    fieldNotSelect: '“{field}” van {label} heeft geen keuzelijst.',
    groupingTooFine: 'Kies een grotere groepering voor deze periode.',
    historyUnavailable:
        'De mutaties konden niet uit je boekhoudpakket worden geladen. Probeer het later opnieuw.',
    importFailed: 'De import is mislukt. Probeer het opnieuw.',
    keyUnreadable:
        'De opgeslagen sleutel kon niet worden geopend. Bewerk de koppeling en vul een nieuwe sleutel in.',
    ledgerMovementsUnavailable:
        'De grootboekmutaties konden niet uit je boekhoudpakket worden geladen. Probeer het later opnieuw.',
    ledgerMovementsUnsupported:
        'Dit boekhoudpakket geeft geen grootboekmutaties door.',
    ledgersReachable:
        '{count, plural, one {# grootboekrekening} other {# grootboekrekeningen}} gevonden',
    metaFieldRequired:
        '{field, select, moneybirdAdministration {Kies een administratie.} wiseProfile {Kies een profiel.} other {Vul “{field}” in.}}',
    moneybirdAdministrationMissing:
        'Je Moneybird-koppeling heeft geen administratie. Bewerk de koppeling en kies er een.',
    moneybirdFailed:
        '{status, select, 401 {Moneybird weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.} 403 {Moneybird weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.} 408 {Moneybird is nu niet bereikbaar. Probeer het later opnieuw.} 500 {Moneybird is nu niet bereikbaar. Probeer het later opnieuw.} 502 {Moneybird is nu niet bereikbaar. Probeer het later opnieuw.} 503 {Moneybird is nu niet bereikbaar. Probeer het later opnieuw.} 504 {Moneybird is nu niet bereikbaar. Probeer het later opnieuw.} other {Moneybird accepteert dit niet. Controleer de grootboekrekening, de btw-code, de datum en het bedrag.}}',
    noAnswer: 'Er kwam geen antwoord. Probeer het later opnieuw.',
    optionsNotLoaded:
        'De keuzes konden niet worden geladen. Probeer het opnieuw.',
    payerMissing:
        'In een bestand van Plane.com staat niet wie betaalde. Kies de firm die betaalde.',
    posting: {
        contactFailed:
            'Het contact kon niet worden gevonden of toegevoegd. {reason}',
        extraPayments:
            'Factuur {invoiceId} heeft {count} betalingen. Verwijder daar eerst de dubbele.',
        knownReference:
            'Een mutatie daar heeft dit betalingskenmerk al. Deze boeking is waarschijnlijk geboekt en daarna is de omschrijving gewijzigd, dus controleer het daar.',
        knownReferenceStart:
            'Een mutatie daar heeft dit betalingskenmerk al. Deze boeking is waarschijnlijk geboekt en daarna is de omschrijving gewijzigd, of een andere boeking begint met dezelfde {length} tekens en je moet deze met de hand invoeren. Controleer het daar.',
        lateSecond:
            '2 mutaties hebben het kenmerk {txnId} ({ids}). Verwijder daar eerst de dubbele.',
        lookupFailed:
            'Er kon niet worden gecontroleerd of deze boeking er al staat. {reason}',
        lookupUnfinished:
            '{reason} Het zoeken naar eerdere boekingen in {label} was nog niet klaar. Als dit elke keer gebeurt, staan daar te veel mutaties om van hieruit te boeken.',
        mayStillArrive:
            'De boeking is daar niet gevonden, maar een poging van minder dan {settleMinutes} minuten geleden kan nog aankomen. Probeer het over {minutes, plural, one {# minuut} other {# minuten}} opnieuw.',
        notFinished: 'Niet afgerond in {label}. {reason}',
        notListedYet:
            'De lijst toont de factuur nog niet. Probeer het later opnieuw.',
        notSent: 'Deze keer niet geboekt in {label}. {reason}',
        otherInvoiceType:
            'Factuur {invoiceId} heeft het kenmerk {txnId}, maar is van de andere soort. Controleer die daar eerst.',
        paymentNotListedYet:
            'Factuur {invoiceId} is betaald, maar de lijst toont de betaling nog niet. Probeer het later opnieuw.',
        paymentUnconfirmed:
            'Factuur {invoiceId} staat daar, maar de betaling is niet bevestigd. {reason}',
        recheckFailed:
            'Factuur {invoiceId} staat daar, maar er kon niet worden gecontroleerd of er later een tweede is aangekomen. {reason}',
        refused: 'Niet geboekt in {label}. {reason}',
        requestLimit:
            'Te veel verzoeken in korte tijd. Probeer het over {minutes, plural, one {# minuut} other {# minuten}} opnieuw.',
        sameAmountAndLedger:
            'Mogelijk dubbel: mutatie {externalId} op {date} heeft hetzelfde bedrag en dezelfde grootboekrekening.',
        searchTooWide:
            'Zoeken naar “{text}” gaf {count} of meer mutaties, te veel om te controleren.',
        sentByAnotherRun:
            'Een andere import heeft deze boeking zojuist verstuurd, dus die is misschien geboekt.',
        severalMutations:
            '{count} mutaties hebben het kenmerk {txnId} ({ids}). Verwijder daar eerst de dubbele.',
        timeLimit: 'De tijd voor één poging was om.',
        tooManyToCheck:
            'Er zijn {count} mutaties van {start} tot en met {end}, te veel om op dubbele boekingen te controleren.',
        unconfirmed:
            'Deze boeking is niet bevestigd door {label}, dus die staat er misschien al. {reason} Boek de import over {minutes} minuten opnieuw; eerst wordt gecontroleerd of de boeking er al staat.',
    },
    postingConnectionLost:
        'De verbinding viel weg, dus sommige boekingen zijn misschien al geboekt. Controleer je internet en herlaad deze pagina voordat je opnieuw boekt.',
    profilesReachable:
        '{count, plural, one {# profiel} other {# profielen}} gevonden',
    providerMissing: 'Deze koppeling heeft geen boekhoudpakket.',
    providerNotRegistered:
        'Dit boekhoudpakket is hier niet bekend: “{provider}”.',
    refundOut:
        'Een terugbetaling is geld dat binnenkomt. Kies de richting “In”.',
    requestTimedOut: 'Het antwoord duurde te lang. Probeer het later opnieuw.',
    riseAmountUnreadable:
        'In het bestand van Rise is het bedrag “{amount}” van de payout van {payer} niet te lezen.',
    riseDateUnreadable:
        'In het bestand van Rise is de datum “{date}” van de payout van {payer} niet te lezen.',
    riseHistoryAmountUnreadable:
        'In de geschiedenis van Rise is het bedrag “{amount}” van de betaling van {payer} niet te lezen.',
    riseHistoryDateUnreadable:
        'In de geschiedenis van Rise is de datum “{date}” van de betaling van {payer} niet te lezen.',
    ruleAmountWrong: 'Vul een bedrag boven 0 in, met hoogstens 2 decimalen',
    ruleDateRangeReversed: 'De einddatum mag niet voor de startdatum liggen',
    ruleNotCreated: 'De regel kon niet worden toegevoegd. Probeer het opnieuw.',
    rulePatternInvalid:
        'Dit patroon is niet geldig. Controleer de haakjes en tekens',
    rulePatternSlow:
        'Dit patroon kan een import laten vastlopen, omdat het een groep herhaalt die op meer manieren past, zoals (a+)+. Gebruik een reeks zoals [ab]+, of haal de herhaling weg.',
    runChanged:
        'De import is gewijzigd terwijl je aan het bewerken was. Probeer het opnieuw.',
    runInterrupted:
        'Deze import is tijdens het boeken gestopt, dus deze boeking is misschien geboekt. Ga eerst verder met de import.',
    runLog: {
        allPosted: 'Elke boeking van deze import was al geboekt.',
        alreadyPosting:
            'Deze import of een andere wordt nu geboekt. Probeer het opnieuw als die klaar is.',
        apiFetchFailed:
            'De transacties van {label} konden niet worden gelezen. {reason}',
        apiFetchStarted: 'De transacties van {label} worden gelezen…',
        apiReturned:
            '{count, plural, one {# transactie} other {# transacties}} gelezen uit {label}.',
        apiSourceGone:
            'Een gekozen bron bestaat niet meer, dus de transacties ervan zijn niet gelezen. Herlaad deze pagina.',
        apiSourceMissing:
            'De koppeling “{credentialKind}” heeft geen transacties om te lezen en is overgeslagen.',
        bankAccountsMissing:
            '{skipped, plural, one {# transactie} other {# transacties}} overgeslagen: geen bankrekening ingesteld voor {currencies}. Voeg die toe onder Boekingsregels.',
        bookingsBuilt:
            '{bookings, plural, one {# boeking} other {# boekingen}}, {unknowns, plural, one {# onbekende tegenpartij} other {# onbekende tegenpartijen}}, {skipped} overgeslagen.',
        connectFailed:
            'Geen verbinding met {label}, dus deze poging heeft niets geboekt. Wat al geboekt was, blijft geboekt. {reason}',
        credentialWithoutProvider:
            'De koppeling “{credentialKind}” heeft geen boekhoudpakket.',
        duplicateCheckFailed:
            'Er is niets geboekt, omdat in {label} niet kon worden gecontroleerd welke payouts er al staan. {reason}',
        duplicatePayoutSkipped:
            'Payout uit {source} van {amount} {currency} op {date} ({merchant}) overgeslagen: dezelfde payout is al geïmporteerd uit {keptSource} op {keptDate}.',
        fileParsed:
            'Bestand van {label} bevat {count, plural, one {# transactie} other {# transacties}}.',
        fileParseFailed:
            'Het bestand van {label} kon niet worden gelezen. {reason}',
        fileSourceGone:
            'Een gekozen bron voor een bestand bestaat niet meer, dus het bestand is niet gelezen. Herlaad deze pagina.',
        fileSourceMissing:
            'De koppeling “{credentialKind}” kan geen bestanden lezen en is overgeslagen.',
        fxSkipped:
            'Er is niets om te rekenen, dus er zijn geen wisselkoersen geladen.',
        nothingToPost: 'Geen boekingen om te boeken.',
        noTransactions: 'Geen transacties gevonden.',
        notRecorded:
            'Geboekt in {label} als {externalId}, maar dat kon hier niet worden opgeslagen. Je kunt na 15 minuten verder met deze import; eerst wordt gecontroleerd of de boeking er al staat.',
        notSentYet:
            '{count, plural, one {# boeking is} other {# boekingen zijn}} nog niet geboekt. {reason} Boek de import opnieuw om verder te gaan.',
        otherConnection:
            'Deze import is gemaakt voor een andere boekhoudkoppeling. Start een nieuwe import voor de actieve koppeling.',
        possibleDuplicate:
            'Mogelijk dubbel: {label} heeft al mutatie {externalId} op {date} voor hetzelfde bedrag en dezelfde grootboekrekening. Niet geboekt.',
        postingStarted:
            '{count, plural, one {# boeking} other {# boekingen}} boeken in {label}…',
        providerNotRegistered:
            'Dit boekhoudpakket is hier niet bekend: “{provider}”.',
        ratesFetchFailed:
            'De wisselkoersen konden niet worden geladen, dus er is niets geïmporteerd. {reason}',
        ratesFetchStarted:
            'Wisselkoersen laden van {start} tot {end} voor {currencies}',
        runNotFound: 'De import is niet gevonden.',
        runStopped: 'De import is gestopt.',
        transactionsCollected: 'Totaal transacties: {total}',
        transactionsDeduplicated:
            'Totaal transacties: {total} ({duplicates, plural, one {# dubbele payout} other {# dubbele payouts}} overgeslagen)',
    },
    runNotCreated: 'De import kon niet worden opgeslagen. Probeer het opnieuw.',
    runNotFound: 'Deze import is niet gevonden.',
    secretTooShort: 'Vul de sleutel in, minstens {min, number} tekens',
    sourceMissing: 'De koppeling “{label}” heeft geen transacties',
    streamOpenFailed:
        'De verbinding kon niet worden geopend. Probeer het opnieuw.',
    streamRefused: {
        connection:
            'Deze koppeling bestaat niet meer of heeft geen sleutel. Controleer die bij Koppelingen.',
        signedOut:
            'Je bent niet meer ingelogd, of dit account mag dit niet. Log opnieuw in.',
        tooOften:
            'Je hebt dit het afgelopen uur te vaak gedaan. Probeer het over een uur opnieuw.',
    },
    testProviderNotRegistered:
        'Dit boekhoudpakket is hier niet bekend: “{provider}”.',
    unexpected:
        'Er ging iets onverwachts mis. Herlaad de pagina en probeer het opnieuw.',
    wiseProfileMissing:
        'Je Wise-koppeling heeft geen profiel. Bewerk de koppeling en kies er een.',
    wiseRequestRefused:
        'Wise accepteert dit verzoek niet. Bewerk de koppeling en kies het profiel opnieuw.',
    wiseTimedOut: 'Wise reageerde niet op tijd. Probeer het later opnieuw.',
    wiseUnavailable:
        '{status, select, 401 {Wise weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.} 403 {Wise weigert de sleutel. Bewerk de koppeling en vul een nieuwe sleutel in.} other {Wise is nu niet bereikbaar. Probeer het later opnieuw.}}',
};
