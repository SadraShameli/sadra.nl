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
        eboekhoudenSecret: 'Sleutel (toegangstoken)',
        eboekhoudenSource: 'Naam van deze koppeling in eBoekhouden',
        eboekhoudenSourceDescription:
            'De naam waarmee deze site daar inlogt. Je kunt hem zo laten.',
        moneybirdAdministration: 'Administratie',
        moneybirdSecret: 'Sleutel (persoonlijk toegangstoken)',
        planeDescription:
            'Boekt payouts van Plane.com. Bij elke CSV kies je welke firm heeft betaald.',
        riseDescription:
            'Boekt payouts zodra ze op je Rise-saldo staan. Dezelfde betaling die via Wise binnenkomt, wordt overgeslagen.',
        wiseIncoming: 'Importeert ook inkomende overboekingen',
        wiseIncomingDescription:
            'Een payout die al in een CSV van Plane of Rise staat, wordt overgeslagen.',
        wiseProfile: 'Profiel',
        wiseSandbox: 'Testomgeving',
        wiseSecret: 'Sleutel (API-token)',
    },
    form: {
        add: 'Koppeling toevoegen',
        clearSelection: 'Selectie wissen',
        created: 'Koppeling toegevoegd.',
        currentOption: 'Huidig: {value}',
        label: 'Naam',
        labelPlaceholder: 'bijv. Hoofdrekening',
        load: 'Laden',
        loadField: 'Laad de keuzes voor {field}',
        loadFirst: 'Laad eerst de keuzes',
        pickOne: 'Kies er een',
        provider: 'Aanbieder',
        refresh: 'Vernieuwen',
        secretHint: 'Vul alleen iets in als je het wilt vervangen.',
        secretSaved: 'Opgeslagen',
        tokenFirst: 'Vul eerst de sleutel in',
    },
    manager: {
        activated: '{label} is nu actief.',
        active: 'Actief',
        added: 'Toegevoegd {date}',
        close: 'Sluiten',
        deleted: 'Koppeling verwijderd.',
        deleteDescription:
            'De boekingsregels en bankrekeningen worden mee verwijderd. Eerdere imports blijven staan.',
        deleteTitle: '“{label}” verwijderen?',
        editTitle: 'Koppeling bewerken',
        emptyDescription:
            'Voeg een bank-, kaart- of boekhoudkoppeling toe om te beginnen met importeren.',
        emptyTitle: 'Nog geen koppelingen',
        inactive: 'Niet actief',
        lastUsed: 'Laatst gebruikt {date}',
        metaValue: '{label}: {value}',
        neverUsed: 'Nooit gebruikt',
        sectionDescription: {
            accounting:
                'Hier komen je boekingen terecht. De actieve koppeling wordt voor elke import gebruikt.',
            transactions:
                'Hier komen je transacties vandaan: je banken, kaarten en CSV-bestanden.',
        },
        sectionTitle: {
            accounting: 'Boekhouding',
            transactions: 'Transactiebronnen',
        },
        setActive: 'Actief maken',
        test: 'Testen',
        testing: 'De koppeling testen…',
        testPassed: 'Werkt, {detail}.',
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
