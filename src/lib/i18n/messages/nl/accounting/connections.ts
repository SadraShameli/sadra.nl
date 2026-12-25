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
        info: 'Deze namen komen uit je boekingsregels, zodat een payout bij dezelfde tegenpartij komt als de aankoop.',
        none: 'Kies een bestaande tegenpartij',
    },
    credentials: {
        eboekhoudenSecret: 'Toegangstoken',
        eboekhoudenSource: 'Naam van deze koppeling in eBoekhouden',
        moneybirdAdministration: 'Administratie',
        moneybirdSecret: 'Persoonlijk toegangstoken',
        planeDescription:
            'Boekt payouts van Plane.com. Bij elke CSV kies je welke firm heeft betaald.',
        riseDescription:
            'Boekt payouts zodra ze op je Rise-saldo staan. Dezelfde betaling die via Wise binnenkomt, wordt overgeslagen.',
        wiseIncoming: 'Importeert ook inkomende overboekingen',
        wiseIncomingDescription:
            'Importeert ook payouts die in Wise binnenkomen. Een payout die al in een CSV van Plane of Rise staat, wordt overgeslagen.',
        wiseProfile: 'Profiel',
        wiseSandbox: 'Testomgeving',
        wiseSecret: 'API-token',
    },
    form: {
        add: 'Koppeling toevoegen',
        cancel: 'Annuleren',
        clearSelection: 'Selectie wissen',
        created: 'Koppeling toegevoegd.',
        currentOption: 'Huidig: {value}',
        label: 'Naam',
        labelPlaceholder: 'bijv. Hoofdrekening',
        load: 'Laden',
        loadFirst: 'Laad eerst de opties',
        newTitle: 'Koppeling toevoegen',
        pickOne: 'Kies er een',
        provider: 'Aanbieder',
        providerOption:
            '{label} ({role, select, accounting {boekhouding} other {transacties}})',
        refresh: 'Vernieuwen',
        saveFailed: 'De koppeling kon niet worden opgeslagen.',
    },
    manager: {
        activated: '{label} is nu actief.',
        active: 'Actief',
        added: 'Toegevoegd {date}',
        addedAndUsed: 'Toegevoegd {date} · laatst gebruikt {lastUsed}',
        close: 'Sluiten',
        deleted: 'Koppeling verwijderd.',
        deleteDescription:
            'De boekingsregels en bankrekeningen worden mee verwijderd. Eerdere imports blijven staan.',
        deleteTitle: '“{label}” verwijderen?',
        editTitle: 'Koppeling bewerken',
        emptyDescription:
            'Voeg een bank-, kaart- of boekhoudkoppeling toe om te beginnen met importeren.',
        emptyTitle: 'Nog geen koppelingen',
        metaSet: 'Ingesteld',
        metaValue: '{label}: {value}',
        sectionDescription: {
            accounting:
                'Hier worden boekingen geboekt. De actieve koppeling wordt voor elke import gebruikt.',
            transactions:
                'Hier komen je transacties vandaan: je banken, kaarten en CSV-bestanden.',
        },
        sectionTitle: {
            accounting: 'Boekhouding',
            transactions: 'Transactiebronnen',
        },
        setActive: 'Actief maken',
        test: 'Testen',
        testFailed: '{label}: {detail}',
        testPassed: '{label}: OK · {detail} · {latency}ms',
        unknownKind: 'Dit soort koppeling wordt niet ondersteund: {kind}.',
        updated: 'Koppeling bijgewerkt.',
    },
    missing: {
        description: {
            accounting:
                'Voeg je boekhoudpakket toe onder Koppelingen om de gegevens te laden.',
            transactions:
                'Voeg een bank of een CSV-bron toe onder Koppelingen om de transacties te zien.',
        },
        open: 'Koppelingen openen',
        title: {
            accounting: 'Geen boekhoudkoppeling',
            transactions: 'Geen transactiebron',
        },
    },
};
