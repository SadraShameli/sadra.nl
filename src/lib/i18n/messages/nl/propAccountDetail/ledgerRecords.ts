import { type accountDetailLedgerRecordsMessages } from '~/lib/i18n/messages/en/propAccountDetail/ledgerRecords';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchAccountDetailLedgerRecordsMessages: Translated<
    typeof accountDetailLedgerRecordsMessages
> = {
    date: 'Datum',
    events: {
        affectedLoading:
            'Je andere accounts laden. Wat de regels van de firm met je andere accounts doen als dit account live gaat, wordt getoond zodra ze zijn geladen; vastleggen kan pas daarna.',
        affectedOutdated:
            'Je andere accounts konden niet worden vernieuwd, dus de lijst hieronder kan verouderd zijn. Vastleggen kan pas als ze weer zijn geladen.',
        affectedOutdatedTitle: 'Andere accounts zijn mogelijk verouderd',
        affectedUnavailable:
            'Je andere accounts konden niet worden geladen, dus wat de regels van de firm ermee doen wordt niet getoond. Vastleggen kan pas als ze zijn geladen.',
        affectedUnavailableTitle: 'Andere accounts niet geladen',
        bustCause: 'Oorzaak van het verlies',
        change: '{field}: {from} naar {to}',
        choose: 'Kies een gebeurtenis',
        confirmRead:
            'Ik heb gelezen wat het vastleggen van deze gebeurtenis verandert',
        empty: 'Nog geen accountgebeurtenissen vastgelegd',
        event: 'Gebeurtenis',
        eventHint:
            'Je ziet alleen gebeurtenissen die bij de huidige fase en status van het account kunnen.',
        formLabel: 'Een gebeurtenis vastleggen',
        ledgerOnly:
            'Dit is een kasboekaccount, dus er zijn geen planregels die de gebeurtenissen controleren: leg hier vast dat het verloren, gesloten of afgerond is, zodat de status klopt. Een funded reset vraagt een gemodelleerd plan; als de firm het account herstelt, leg dat dan vast als herstel door de firm, met een notitie.',
        noneApply: 'Er is nu geen gebeurtenis die bij dit account past',
        planUnreadable:
            'Je kunt gebeurtenissen vastleggen zodra het plan van het account weer kan worden gelezen.',
        record: 'Gebeurtenis vastleggen',
        recorded: '{event} vastgelegd',
        reversalNote: 'Vermeld waarom de firm het account heeft hersteld.',
        sentLive: {
            detail: 'Dit account is net live gegaan bij {firm}. Als je de firm vastlegt als "Gestopt: live gezet", krijgt elk ander account dat je daar nog simuleert een markering.',
            done: '{firm} gemarkeerd als live gezet',
            mark: '{firm} markeren als live gezet',
            notNow: 'Niet nu',
            title: '{firm} markeren als live gezet?',
        },
        suspend: 'Deze accounts opschorten bij het vastleggen',
        suspendRequired:
            'Bevestig eerst de accounts die de firm opschort voordat je deze overgang naar live vastlegt; zonder die accounts wordt vastleggen geweigerd.',
    },
    fees: {
        add: 'Kosten toevoegen',
        addTitle: 'Kosten toevoegen',
        amount: 'Bedrag',
        amountInfo:
            'Vooraf ingevuld met de lijstprijs van het plan voor deze ene post, zonder kortingscode, en leeg als het plan zo’n post niet heeft; vul in wat je echt hebt betaald. Leg elke abonnementsmaand, ook de eerste, apart vast als abonnementskosten.',
        amountInfoLedger:
            'Vul in wat je hebt betaald. Leg elke abonnementsmaand apart vast als abonnementskosten.',
        check: {
            'above-list': 'Boven de lijstprijs',
            'at-list': 'Gelijk aan de lijstprijs',
            discounted: 'Met korting',
            'no-list-price': 'Geen lijstprijs',
        },
        deleted: 'Kosten verwijderd',
        deleteDescription:
            'Dit verwijdert de kosten definitief uit dit account en uit je totalen.',
        deleteTitle: 'Deze kosten verwijderen?',
        difference: 'Verschil',
        editTitle: 'Kosten bewerken',
        empty: 'Nog geen kosten vastgelegd',
        feeKind: 'Soort kosten',
        listPrice: 'Lijstprijs',
        listPriceUnknown:
            'Voor deze kosten is bij dit plan geen lijstprijs bekend.',
        recorded: 'Kosten vastgelegd',
        row: 'de kosten ({kind}) betaald op {date}',
        save: 'Kosten opslaan',
        saved: 'Kosten opgeslagen',
    },
    kind: 'Soort',
    note: 'Notitie',
    paidOn: 'Betaald op',
    payouts: {
        add: 'Payout toevoegen',
        addTitle: 'Een payout toevoegen',
        approvedOn: 'Goedgekeurd op',
        deleted: 'Payout verwijderd',
        deleteDescription:
            'Dit verwijdert de payout definitief uit dit account en uit je totalen.',
        deleteTitle: 'Deze payout verwijderen?',
        editTitle: 'Payout bewerken',
        empty: 'Nog geen payouts vastgelegd',
        gross: 'Bruto',
        grossAmount: 'Brutobedrag',
        netMissing: 'netto niet ingevuld',
        netReceived: 'Netto ontvangen',
        received: 'Ontvangen',
        recorded: 'Payout vastgelegd',
        requested: 'Aangevraagd',
        requestedOn: 'Aangevraagd op',
        row: 'de payout aangevraagd op {date}',
        save: 'Payout opslaan',
        saved: 'Payout opgeslagen',
    },
    status: 'Status',
    violations: {
        add: 'Overtreding toevoegen',
        addTitle: 'Een overtreding toevoegen',
        cost: 'Kosten',
        costHint:
            'Laat leeg als de kosten in dollars niet bekend zijn. Een negatief bedrag betekent dat de overtreding toch geld opleverde.',
        costMissing: 'Voor deze overtreding zijn geen kosten vastgelegd.',
        decisionOn: 'Beslissing op {date}',
        deleted: 'Overtreding verwijderd',
        deleteDescription:
            'Dit verwijdert de overtreding definitief uit dit account.',
        deleteTitle: 'Deze overtreding verwijderen?',
        editTitle: 'Overtreding bewerken',
        empty: 'Nog geen regelovertredingen vastgelegd',
        forcedRecovery:
            '{kind}; de stap omhoog van de gedocumenteerde ladder na een verlies is geen overtreding',
        linkedDecision: 'Gekoppelde beslissing',
        linkedDecisions: 'de gekoppelde beslissingen',
        logTitle: 'Een overtreding vastleggen',
        noDecision: 'Geen gekoppelde beslissing',
        recorded: 'Overtreding vastgelegd',
        row: 'de overtreding van {date} ({kind})',
        save: 'Overtreding opslaan',
        saved: 'Overtreding opgeslagen',
    },
};
