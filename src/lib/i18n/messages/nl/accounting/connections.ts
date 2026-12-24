import { type connectionMessages } from '~/lib/i18n/messages/en/accounting/connections';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchConnectionMessages: Translated<typeof connectionMessages> = {
    active: {
        set: {
            accounting:
                'Boekhouding: <connection>{descriptor} · {label}</connection>',
            transactions:
                'Bron: <connection>{descriptor} · {label}</connection>',
        },
        unset: {
            accounting: 'Geen boekhoudkoppeling ingesteld.',
            transactions: 'Geen transactiebron ingesteld.',
        },
    },
    counterpart: {
        info: 'Komt uit de tegenpartijen van je boekingsregels, zodat een payout bij dezelfde tegenpartij terechtkomt als de aankoop.',
        none: 'Kies een bestaande tegenpartij',
    },
    credentials: {
        eboekhoudenSecret: 'Toegangstoken',
        eboekhoudenSource: 'Bronkenmerk',
        moneybirdAdministration: 'Administratie',
        moneybirdSecret: 'Persoonlijk toegangstoken',
        planeDescription:
            'Boekt payouts van Plane.com voor elke firm die via Plane betaalt. De export heeft geen kolom voor de firm, dus kies je bij elke CSV die je uploadt welke firm heeft betaald.',
        riseDescription:
            'Boekt payouts wanneer ze op je Rise-saldo binnenkomen. Een bijbehorende inkomende Wise-overboeking (zelfde bedrag en valuta binnen 3 dagen) wordt overgeslagen als je beide importeert, en het logboek noemt elke overgeslagen overboeking.',
        wiseIncoming: 'Inkomende overboekingen importeren',
        wiseIncomingDescription:
            'Importeer ook inkomende overboekingen (payouts). Als een payout-CSV, zoals die van Plane of Rise, over hetzelfde geld gaat (zelfde bedrag en valuta binnen 3 dagen), wordt de Wise-regel overgeslagen en staat dat in het logboek.',
        wiseProfile: 'Profiel',
        wiseSandbox: 'Sandbox',
        wiseSecret: 'API-token',
    },
    form: {
        add: 'Koppeling toevoegen',
        cancel: 'Annuleren',
        clearSelection: 'Selectie wissen',
        created: 'Koppeling toegevoegd',
        currentOption: 'huidig: {value}',
        label: 'Naam',
        labelPlaceholder: 'bijv. Hoofdrekening',
        load: 'Laden',
        loadFirst: 'Laad eerst de opties',
        newTitle: 'Nieuwe koppeling',
        pickOne: 'Kies er een',
        provider: 'Aanbieder',
        providerOption:
            '{label} ({role, select, accounting {boekhouding} other {transacties}})',
        refresh: 'Vernieuwen',
        saveFailed: 'De koppeling kon niet worden opgeslagen',
    },
    manager: {
        activated: '{label} is nu actief',
        active: 'Actief',
        added: 'Toegevoegd {date}',
        addedAndUsed: 'Toegevoegd {date} · laatst gebruikt {lastUsed}',
        close: 'Sluiten',
        deleted: 'Koppeling verwijderd',
        deleteDescription:
            'De boekingsregels en gekoppelde bankrekeningen worden mee verwijderd. Eerdere runs houden hun geschiedenis.',
        deleteTitle: '"{label}" verwijderen?',
        editTitle: 'Koppeling bewerken',
        emptyDescription:
            'Voeg een bank-, kaart- of boekhoudkoppeling toe om te beginnen met importeren.',
        emptyTitle: 'Nog geen koppelingen',
        metaSet: '(ingesteld)',
        metaValue: '{label}: {value}',
        sectionDescription: {
            accounting:
                'Hier worden boekingen geboekt. De actieve koppeling wordt voor elke run gebruikt.',
            transactions:
                'Hier komen transacties vandaan: bank-API’s en CSV-exports.',
        },
        sectionTitle: {
            accounting: 'Boekhouding',
            transactions: 'Transactiebronnen',
        },
        setActive: 'Actief maken',
        test: 'Testen',
        testFailed: '{label}: {detail}',
        testPassed: '{label}: OK · {detail} · {latency}ms',
        unknownKind:
            'Onbekend type koppeling "{kind}": geen beschrijving geregistreerd.',
        updated: 'Koppeling bijgewerkt',
    },
    missing: {
        description: {
            accounting:
                'Voeg het boekhoudpakket toe onder Koppelingen om de gegevens te laden.',
            transactions:
                'Voeg een bank of een CSV-bron toe onder Koppelingen om de transacties te lezen.',
        },
        open: 'Koppelingen openen',
        title: {
            accounting: 'Geen boekhoudkoppeling',
            transactions: 'Geen transactiebron',
        },
    },
};
