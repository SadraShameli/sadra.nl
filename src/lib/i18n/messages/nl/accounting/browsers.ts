import { type browserMessages } from '~/lib/i18n/messages/en/accounting/browsers';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchBrowserMessages: Translated<typeof browserMessages> = {
    ledgers: {
        allCategories: 'Alle categorieën',
        category: 'Categorie',
        code: 'Code',
        description: 'Omschrijving',
        emptyDescription:
            'Het boekhoudpakket heeft nog geen grootboekrekeningen.',
        emptyTitle: 'Geen grootboekrekeningen',
        fetchFailed: 'De grootboekrekeningen konden niet worden opgehaald',
        group: 'Groep',
        id: 'ID',
        noMatches: 'Geen grootboekrekeningen voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        search: 'Grootboekrekeningen zoeken…',
        title: 'Grootboekrekeningen',
    },
    mutations: {
        allTypes: 'Alle soorten',
        amount: 'Bedrag',
        anyDate: 'Elke datum',
        date: 'Datum',
        dateFilter: 'Mutatiedatum',
        description: 'Omschrijving',
        emptyDescription:
            'Boekingen die in het boekhoudpakket zijn geboekt, verschijnen hier.',
        emptyTitle: 'Nog geen mutaties',
        fetchFailed: 'De mutaties konden niet worden opgehaald',
        id: 'ID',
        ledger: 'Grootboekrekening',
        ledgersUnavailable:
            'Grootboekrekening {ledgerId} heeft hier geen naam omdat de lijst met grootboekrekeningen niet kon worden geladen: {reason}',
        ledgerUnknown:
            'Grootboekrekening {ledgerId} staat niet in de lijst met grootboekrekeningen van dit pakket.',
        limited:
            'De nieuwste {shown} mutaties staan hier{total, select, unknown {} other { van {total}}}. Kies datums voor oudere.',
        noMatches: 'Geen mutaties voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        reference: 'Kenmerk',
        search: 'Mutaties zoeken…',
        title: 'Mutaties',
        type: 'Soort',
    },
    transactions: {
        allDirections: 'Alle richtingen',
        allMatches: 'Herkend en onbekend',
        amount: 'Bedrag',
        anyDate: 'Elke datum',
        date: 'Datum',
        dateFilter: 'Transactiedatum',
        direction: 'Richting',
        directionColumn: 'Richting',
        emptyDescription:
            'Deze bron heeft geen transacties in de laatste {days} dagen. Kies een eerdere transactiedatum om verder terug te kijken.',
        emptyTitle: 'Nog geen transacties',
        fee: 'Kosten',
        fetchFailed: 'De transacties konden niet worden opgehaald',
        id: 'ID',
        match: 'Herkend als',
        matched: 'Herkend',
        merchant: 'Winkelier',
        noMatches: 'Geen transacties voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        search: 'Transacties zoeken…',
        title: 'Transacties',
        unknown: 'Onbekend',
    },
};
