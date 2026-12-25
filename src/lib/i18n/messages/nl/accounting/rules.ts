import { type ruleMessages } from '~/lib/i18n/messages/en/accounting/rules';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchRuleMessages: Translated<typeof ruleMessages> = {
    backtest: {
        checking: 'De laatste {days} dagen controleren',
        result: 'Zou <strong>{matched}</strong> van {total, plural, one {# transactie} other {# transacties}} in de laatste {days} dagen herkennen.',
        resultWithTotals:
            'Zou <strong>{matched}</strong> van {total, plural, one {# transactie} other {# transacties}} in de laatste {days} dagen herkennen, samen {totals}.',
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
            'Koppel elke bankrekening of valuta aan de grootboekrekening waarop die wordt geboekt.',
        editTitle: 'Bankrekening bewerken',
        emptyDescription:
            'Koppel een valuta van je bank aan een grootboekrekening om te beginnen met importeren.',
        emptyTitle: 'Geen bankrekeningen',
        ledger: 'Grootboekrekening',
        newTitle: 'Bankrekening toevoegen',
        noMatches: 'Geen bankrekeningen voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        row: '{currency}-bankrekening',
        search: 'Bankrekeningen zoeken',
        title: 'Bankrekeningen',
    },
    form: {
        anyDate: 'Elke datum',
        counterpart: 'Naam tegenpartij',
        counterpartPlaceholder: 'bijv. Amazon EU',
        currency: 'Valuta (optioneel)',
        currencyPlaceholder: 'bijv. EUR',
        dateRange: 'Periode (optioneel)',
        direction: 'Richting',
        editTitle: 'Regel bewerken',
        ledger: 'Grootboekrekening',
        match: 'Winkelier bevat',
        matchPlaceholder: 'bijv. amazon',
        matchType: 'Manier van vergelijken',
        maxAmount: 'Maximumbedrag (optioneel)',
        maxAmountPlaceholder: 'bijv. 500',
        minAmount: 'Minimumbedrag (optioneel)',
        minAmountPlaceholder: 'bijv. 10',
        newTitle: 'Regel toevoegen',
        vatCode: 'Btw-code',
    },
    list: {
        add: 'Regel toevoegen',
        allDirections: 'Alle richtingen',
        allLedgers: 'Alle grootboekrekeningen',
        allVatCodes: 'Alle btw-codes',
        counterpart: 'Tegenpartij',
        deleteDescription:
            'Nieuwe imports tonen de transacties die deze regel herkende als onbekend.',
        deleteTitle: 'De regel voor “{match}” verwijderen?',
        description:
            'Koppel een tegenpartij aan een grootboekrekening, een richting en een btw-code.',
        directionColumn: 'Richting',
        emptyDescription: 'Regels bepalen hoe elke transactie wordt geboekt.',
        emptyTitle: 'Nog geen regels',
        ledger: 'Grootboekrekening',
        match: 'Zoektekst',
        moveDown: 'Omlaag',
        moveUp: 'Omhoog',
        needsFix: 'Aanpassing nodig',
        noMatches: 'Geen regels voldoen aan deze filters.',
        noMatchesTitle: 'Geen resultaten',
        search: 'Regels zoeken',
        title: 'Regels',
        vat: 'Btw',
    },
    matchTypes: {
        contains: 'Bevat',
        exact: 'Exact gelijk',
        regex: 'Patroon (regex)',
    },
};
