import { type runMessages } from '~/lib/i18n/messages/en/accounting/runs';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRunMessages: Translated<typeof runMessages> = {
    browser: {
        allStatuses: 'Alle statussen',
        allTargets: 'Alle doelen',
        bookings: 'Boekingen',
        created: 'Aangemaakt',
        emptyDescription: 'Elke import verschijnt hier met de boekingen.',
        emptyTitle: 'Nog geen imports',
        fetchFailed: 'De imports konden niet worden opgehaald',
        noMatches: 'Geen imports voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        open: 'Openen',
        row: 'Import van {date}',
        since: 'Vanaf {date}',
        start: 'Import starten',
        startDate: 'Startdatum',
        status: 'Status',
        target: 'Doel',
        title: 'Imports',
        total: 'Totaal',
        unknowns: 'Onbekend',
        unreadableTotals:
            'De totalen van deze import konden niet worden gelezen.',
    },
    detail: {
        bookings: 'Boekingen',
        bookingsDescription:
            '<number>{count, plural, one {# boeking} other {# boekingen}}</number> in deze import. Wijzigingen worden meteen opgeslagen.',
        interruptedDetail:
            'Ga hieronder verder om te boeken wat nog ontbreekt.',
        interruptedTitle: 'Deze import is tijdens het boeken gestopt',
        skipped: 'Overgeslagen',
        summary:
            'Aangemaakt <moment>{created}</moment> · transacties vanaf <moment>{since}</moment> · doel <target></target>',
        total: 'Totaal',
        unknown: 'Onbekende transacties',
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
        payingFirm: 'Firm die betaalt',
        pickDate: 'Kies een datum',
        resolvingStart: 'Je laatste boeking opzoeken',
        run: 'Transacties lezen',
        sources: 'Bronnen',
        startDate: 'Startdatum',
        title: 'Import starten',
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
            'Boekingen die al in {target} staan, worden niet opnieuw verstuurd. Heb je daar het kenmerk of de omschrijving gewijzigd, dan wordt die boeking dubbel verstuurd.',
        continuePosting: 'Verder boeken in {target}',
        continueTitle: 'Verdergaan met deze import?',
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
        total: '{count, plural, one {# boeking} other {# boekingen}} in deze import.',
    },
    results: {
        audit: 'Herkende namen ({count})',
        bookings: 'Boekingen ({count})',
        charts: 'Grafieken',
        connectionNeeded: 'Voeg je boekhoudpakket toe om te boeken',
        description:
            'Controleer de boekingen voordat je ze boekt. Wijzigingen worden meteen opgeslagen.',
        emptyDescription: 'De import is klaar, maar er valt niets te boeken.',
        emptyTitle: 'Niets te boeken',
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
