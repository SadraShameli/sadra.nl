import { type runMessages } from '~/lib/i18n/messages/en/accounting/runs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRunMessages: Translated<typeof runMessages> = {
    browser: {
        allStatuses: 'Alle statussen',
        allTargets: 'Alle doelen',
        bookings: 'Boekingen',
        created: 'Aangemaakt',
        emptyDescription:
            'Elke importrun staat hier, met het voorbeeld en wat er is geboekt.',
        emptyTitle: 'Nog geen runs',
        fetchFailed: 'De runs konden niet worden opgehaald',
        noMatches: 'Geen runs voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        open: 'Openen',
        row: 'run aangemaakt op {date}',
        search: 'Runs zoeken…',
        since: 'vanaf {date}',
        start: 'Run starten',
        startDate: 'Startdatum',
        status: 'Status',
        target: 'Doel',
        title: 'Runs',
        total: 'Totaal',
        unknowns: 'Onbekend',
        unreadableTotals:
            'De opgeslagen totalen van deze run konden niet worden gelezen.',
    },
    detail: {
        bookings: 'Boekingen',
        bookingsDescription:
            '{count, plural, one {# boeking} other {# boekingen}} in deze run. Wijzigingen worden meteen opgeslagen.',
        interruptedDetail:
            'Ga hieronder verder om te boeken wat nog ontbreekt.',
        interruptedTitle: 'Deze run is tijdens het boeken gestopt',
        skipped: 'Overgeslagen',
        summary:
            'Aangemaakt {created} · transacties vanaf {since} · doel <target></target>',
        total: 'Totaal',
        unknown: 'Onbekende transacties',
    },
    log: {
        emptyDescription: 'Start een run om het logboek te zien.',
        emptyTitle: 'Nog geen gebeurtenissen',
        error: 'Fout',
        stages: {
            build: 'boekingen opbouwen',
            'fetch-fx': 'wisselkoersen',
            post: 'boeken',
            sources: 'bronnen',
        },
        warn: 'Waarschuwing',
    },
    plan: {
        abort: 'Afbreken',
        changeCsv: 'Andere CSV',
        chooseCsv: 'CSV kiezen',
        description: 'Kies vanaf wanneer, en welke bronnen je wilt lezen.',
        payingFirm: 'Betalende firm',
        pickDate: 'Kies een datum',
        resolvingStart: 'De laatste boekingsdatum opzoeken',
        run: 'Transacties lezen',
        sources: 'Bronnen',
        startDate: 'Startdatum',
        title: 'Nieuwe import',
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
        continue: 'Verdergaan',
        continueDescription:
            'Elke boeking wordt eerst opgezocht in {target}; alleen wat ontbreekt wordt verstuurd. Een boeking waarvan daar het kenmerk of de omschrijving is gewijzigd, wordt niet herkend.',
        continuePosting: 'Verder boeken in {target}',
        continueTitle: 'Verdergaan met deze run?',
        done: '{posted, plural, one {# mutatie} other {# mutaties}} geboekt.',
        failed: 'Mislukt',
        failedCount: '{count} mislukt',
        failedReason: 'Mislukt: {reason}',
        partly: '{posted} geboekt, {failed} mislukt. Zie de lijst hieronder.',
        posted: 'Geboekt #{externalId}',
        postedCount: '{count} geboekt',
        postTo: 'Boeken in {target}',
        summary:
            '<strong>{total}</strong> {count, plural, one {boeking} other {boekingen}} boeken in {target}.',
        title: 'Boeken in {target}',
        total: '{count, plural, one {# boeking} other {# boekingen}} in totaal in deze run.',
    },
    results: {
        audit: 'Herkende namen ({count})',
        bookings: 'Boekingen ({count})',
        charts: 'Grafieken',
        connectionNeeded: 'Voeg een boekhoudkoppeling toe om te boeken',
        description:
            'Controleer de boekingen voordat je ze boekt. Wijzigingen worden in de run opgeslagen.',
        emptyDescription:
            'De run is klaar, maar heeft geen boekingen opgeleverd.',
        emptyTitle: 'Niets te boeken',
        openConnections: 'Koppelingen openen',
        perCounterpart: 'Per tegenpartij',
        showUnknowns: 'Namen tonen',
        title: 'Voorbeeld',
        totals: 'Totalen',
        unknowns: 'Onbekend ({count})',
        unknownsDetail:
            'Hun transacties staan niet bij de boekingen. Voeg een regel toe en lees de transacties opnieuw.',
        unknownsTitle:
            '{count, plural, one {# naam heeft} other {# namen hebben}} nog geen boekingsregel',
    },
};
