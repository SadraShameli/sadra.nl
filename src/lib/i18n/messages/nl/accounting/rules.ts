import { type ruleMessages } from '~/lib/i18n/messages/en/accounting/rules';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRuleMessages: Translated<typeof ruleMessages> = {
    backtest: {
        checking: 'De laatste {days} dagen controleren',
        result: 'Deze regel herkent <strong>{matched}</strong> van de {total, plural, one {# transactie} other {# transacties}} van de laatste {days} dagen.',
        resultWithTotals:
            'Deze regel herkent <strong>{matched}</strong> van de {total, plural, one {# transactie} other {# transacties}} van de laatste {days} dagen, samen {totals}.',
    },
    banks: {
        add: 'Bankrekening toevoegen',
        allCurrencies: 'Alle valuta’s',
        allLedgers: 'Alle grootboekrekeningen',
        currency: 'Valuta',
        deleteDescription:
            'Nieuwe imports slaan transacties in deze valuta over tot je die weer toevoegt.',
        deleteTitle: 'De {currency}-bankrekening verwijderen?',
        description:
            'De grootboekrekening waarop elke valuta van je bank wordt geboekt.',
        editTitle: 'Bankrekening bewerken',
        emptyDescription:
            'Koppel een valuta van je bank aan een grootboekrekening om te beginnen met importeren.',
        emptyTitle: 'Geen bankrekeningen',
        ledger: 'Grootboekrekening',
        newTitle: 'Bankrekening toevoegen',
        noMatches: 'Geen bankrekeningen voldoen aan deze filters.',
        row: '{currency}-bankrekening',
        search: 'Bankrekeningen zoeken',
        title: 'Bankrekeningen',
    },
    form: {
        anyDate: 'Elke datum',
        counterpart: 'Naam tegenpartij',
        counterpartPlaceholder: 'bijv. Amazon EU',
        currency: 'Valuta',
        dateRange: 'Periode',
        direction: 'Richting',
        editTitle: 'Regel bewerken',
        ledger: 'Grootboekrekening',
        match: 'Zoektekst',
        matchPlaceholder: 'bijv. amazon',
        matchType: 'Manier van vergelijken',
        maxAmount: 'Bedrag tot',
        maxAmountPlaceholder: 'bijv. 500',
        minAmount: 'Bedrag vanaf',
        minAmountPlaceholder: 'bijv. 10',
        moreConditions: 'Meer voorwaarden',
        newTitle: 'Regel toevoegen',
        vatCode: 'Btw-code',
        vatCodePlaceholder: 'Kies btw-code…',
    },
    list: {
        add: 'Regel toevoegen',
        allDirections: 'Alle richtingen',
        allLedgers: 'Alle grootboekrekeningen',
        allVatCodes: 'Alle btw-codes',
        changeOrder: 'Volgorde',
        counterpart: 'Tegenpartij',
        deleteDescription:
            'Nieuwe imports tonen de transacties die deze regel herkende als onbekend.',
        deleteTitle: 'De regel voor “{match}” verwijderen?',
        description:
            'De eerste regel die past, bepaalt hoe een transactie wordt geboekt.',
        directionColumn: 'Richting',
        emptyDescription: 'Regels bepalen hoe elke transactie wordt geboekt.',
        emptyTitle: 'Nog geen regels',
        ledger: 'Grootboekrekening',
        match: 'Zoektekst',
        needsFix: 'Aanpassing nodig',
        noMatches: 'Geen regels voldoen aan deze filters.',
        pattern: 'Patroon',
        place: 'Plek',
        search: 'Regels zoeken',
        title: 'Regels',
        vat: 'Btw-code',
    },
    matchTypes: {
        contains: 'Bevat',
        exact: 'Exact gelijk',
        regex: 'Patroon (regex)',
    },
    order: {
        description:
            'De eerste regel die past, telt. Sleep een regel naar een andere plek.',
        drag: 'Verplaats de regel voor “{match}”',
        save: 'Volgorde opslaan',
        title: 'Volgorde wijzigen',
    },
};
