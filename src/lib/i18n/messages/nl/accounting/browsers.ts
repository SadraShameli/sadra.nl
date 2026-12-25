import { type browserMessages } from '~/lib/i18n/messages/en/accounting/browsers';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchBrowserMessages: Translated<typeof browserMessages> = {
    ledgers: {
        allCategories: 'Alle categorieën',
        category: 'Categorie',
        code: 'Code',
        description: 'Omschrijving',
        emptyDescription:
            'Je boekhoudpakket heeft nog geen grootboekrekeningen.',
        emptyTitle: 'Geen grootboekrekeningen',
        group: 'Groep',
        id: 'ID',
        noun: 'grootboekrekeningen',
        search: 'Rekeningen zoeken',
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
            'Boekingen die in je boekhoudpakket zijn geboekt, verschijnen hier.',
        emptyTitle: 'Nog geen mutaties',
        id: 'ID',
        ledger: 'Grootboekrekening',
        ledgersUnavailable:
            'Grootboekrekening {ledgerId} heeft hier geen naam omdat de lijst met grootboekrekeningen niet kon worden geladen: {reason}',
        ledgerUnknown:
            'Grootboekrekening {ledgerId} staat niet in de lijst van je boekhoudpakket.',
        limited:
            'De nieuwste {shown} mutaties staan hier{total, select, unknown {} other { van {total}}}. Kies datums voor oudere.',
        noun: 'mutaties',
        reference: 'Kenmerk',
        search: 'Mutaties zoeken',
        title: 'Mutaties',
        type: 'Soort',
    },
    transactions: {
        allDirections: 'In en uit',
        allMatches: 'Herkend of niet',
        amount: 'Bedrag',
        anyDate: 'Elke datum',
        date: 'Datum',
        dateFilter: 'Transactiedatum',
        direction: 'Richting',
        emptyDescription:
            'Deze bron heeft geen transacties in de laatste {days} dagen. Kies een eerdere transactiedatum om verder terug te kijken.',
        emptyTitle: 'Nog geen transacties',
        fee: 'Kosten',
        id: 'ID',
        match: 'Herkend als',
        matched: 'Herkend',
        merchant: 'Tegenpartij',
        noun: 'transacties',
        search: 'Transacties zoeken',
        title: 'Transacties',
        unknown: 'Onbekend',
    },
};
