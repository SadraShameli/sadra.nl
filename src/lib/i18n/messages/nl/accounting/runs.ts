import { type runMessages } from '~/lib/i18n/messages/en/accounting/runs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRunMessages: Translated<typeof runMessages> = {
    browser: {
        allStatuses: 'Alle statussen',
        allTargets: 'Alle administraties',
        bookings: 'Boekingen',
        created: 'Aangemaakt',
        emptyDescription: 'Elke import verschijnt hier met de boekingen.',
        emptyTitle: 'Nog geen imports',
        in: 'In',
        noun: 'imports',
        out: 'Uit',
        result: 'Resultaat',
        search: 'Zoeken op tegenpartij',
        start: 'Import starten',
        startDate: 'Vanaf',
        status: 'Status',
        target: 'Administratie',
        unknowns: 'Onbekende namen',
        unreadable: 'Dit aantal kon niet worden gelezen.',
    },
    detail: {
        bookings: 'Boekingen',
        checkConnection: 'Koppeling controleren',
        empty: 'Deze import heeft geen boekingen',
        interruptedDetail:
            'Sommige boekingen zijn misschien al geboekt. Ga hieronder verder: elke boeking wordt eerst opgezocht.',
        interruptedTitle: 'Deze import is tijdens het boeken gestopt',
        lead: 'Transacties vanaf {since}, voor {target}.',
        name: 'Import van {date}',
    },
    log: {
        emptyDescription: 'Start een import om te zien wat er gebeurt.',
        emptyTitle: 'Nog geen gebeurtenissen',
        error: 'Fout',
        stages: {
            build: 'Boekingen',
            'fetch-fx': 'Wisselkoersen',
            post: 'Boeken',
            sources: 'Bronnen',
        },
        warn: 'Waarschuwing',
    },
    plan: {
        abort: 'Afbreken',
        changeCsv: 'Andere CSV',
        chooseCsv: 'CSV kiezen',
        noSource: 'Kies minstens één bron.',
        payingFirm: 'Firm die betaalt',
        problems: {
            file: 'Kies een CSV-bestand.',
            payer: 'Kies de firm die heeft betaald.',
        },
        resolvingStart: 'Je laatste boeking opzoeken',
        run: 'Transacties lezen',
        sources: 'Bronnen',
        startDate: 'Startdatum',
        startDateInFuture:
            'Deze datum ligt in de toekomst. Kies vandaag of een eerdere dag.',
        startDateNote:
            'Oudere transacties worden niet gelezen. Boekingen die van hieruit zijn geboekt, worden herkend zolang het kenmerk en de omschrijving niet zijn gewijzigd. Wat je met de hand hebt ingevoerd, kan dubbel worden geboekt.',
        unread: {
            failedSources:
                '{count, plural, one {# bron kon} other {# bronnen konden}} niet worden gelezen',
            skippedNoBank:
                '{count, plural, one {# transactie had} other {# transacties hadden}} geen bankrekening',
            startFrom: 'Beginnen vanaf {date}',
            title: 'De import vanaf {date} sloeg transacties over',
            unknownNames:
                '{count, plural, one {# naam had} other {# namen hadden}} geen boekingsregel',
        },
    },
    progress: {
        log: 'Logboek',
        stages: {
            build: 'Boekingen opbouwen',
            'fetch-fx': 'Wisselkoersen',
            post: 'Boeken',
            sources: 'Bronnen',
        },
        title: 'Voortgang',
    },
    push: {
        allPosted:
            '{count, plural, one {De boeking is} other {Alle # boekingen zijn}} geboekt.',
        continue: 'Verdergaan',
        continueDescription:
            'Boekingen die al in {target} staan, worden niet opnieuw verstuurd. Heb je daar het kenmerk of de omschrijving gewijzigd, dan wordt die boeking dubbel verstuurd.',
        continuePosting: 'Verder boeken',
        continueTitle: 'Verdergaan met deze import?',
        counts: '{posted, number} geboekt{failed, plural, =0 {} other {, # mislukt}}{unconfirmed, plural, =0 {} other {, # niet bevestigd}}',
        done: '{posted, plural, one {# boeking} other {# boekingen}} geboekt.',
        handWarning:
            'Wat je met de hand hebt ingevoerd, kan dubbel worden geboekt.',
        nonePosted:
            '{count, plural, one {De boeking is} other {De # boekingen zijn}} nog niet geboekt.',
        partly: '{posted, number} geboekt{failed, plural, =0 {} other {, # mislukt}}{unconfirmed, plural, =0 {} other {, # niet bevestigd}}. De reden staat onder elke boeking.',
        postDescription:
            'Ze komen meteen in {target} te staan. Wijzigen of verwijderen kan daarna alleen daar.',
        postingNow: 'Wordt nu geboekt: {posted, number} van {total, number}.',
        postTitle:
            '{count, plural, one {# boeking} other {# boekingen}} boeken in {target}?',
        postTo: 'Boeken in {target}',
        progress: '{current, number} van {total, number}',
        recognizedNote:
            'Boekingen die van hieruit zijn geboekt, worden herkend zolang het kenmerk en de omschrijving niet zijn gewijzigd.',
        somePosted:
            '{posted, number} geboekt, nog {left, number} te boeken{failed, plural, =0 {} other { (# mislukt)}}{unconfirmed, plural, =0 {} other {, # niet bevestigd}}.',
        unconfirmed:
            '{posted, number} geboekt, {left, number} nog niet bevestigd.',
    },
    recent: { all: 'Alle imports', title: 'Laatste imports' },
    results: {
        audit: 'Herkende namen ({count})',
        bookings: 'Boekingen ({count})',
        charts: 'Grafieken',
        connectionNeeded: 'Voeg je boekhoudpakket toe om te boeken',
        description: 'Controleer de boekingen voordat je ze boekt.',
        emptyDescription: 'De import is klaar, maar er valt niets te boeken.',
        emptyTitle: 'Niets te boeken',
        noBookings: 'Geen boekingen: elke naam is nog onbekend',
        openConnections: 'Koppelingen openen',
        perCounterpart: 'Per tegenpartij',
        showUnknowns: 'Namen tonen',
        title: 'Voorbeeld',
        totals: 'Totalen',
        unknowns: 'Onbekend ({count})',
        unknownsDetail:
            'Hun transacties staan niet bij de boekingen. Voeg een regel toe en start de import opnieuw.',
        unknownsTitle:
            '{count, plural, one {# naam heeft} other {# namen hebben}} nog geen boekingsregel',
    },
};
