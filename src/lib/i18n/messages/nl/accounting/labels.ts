import { MutationKind } from '~/lib/accounting/core/MutationKind';
import {
    LedgerCategory,
    VatCode,
} from '~/lib/accounting/providers/eboekhouden/enums';
import { type labelMessages } from '~/lib/i18n/messages/en/accounting/labels';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchLabelMessages: Translated<typeof labelMessages> = {
    accountingBackend: 'boekhoudpakket',
    conversion: {
        ecb: '{currency} → EUR tegen {rate} (ECB)',
        eur: 'EUR, geen omrekening',
        fee: 'Kosten {amount}',
        unsupported: 'Niet-ondersteunde valuta {currency}',
    },
    dialogs: {
        create: { pending: 'Aanmaken…', submit: 'Aanmaken' },
        edit: { pending: 'Opslaan…', submit: 'Wijzigingen opslaan' },
    },
    directions: { IN: 'In', OUT: 'Uit' },
    leads: {
        connections:
            'De bank-, kaart- en boekhoudrekeningen waaruit de import leest en waarin die boekt. De geheime sleutels worden versleuteld opgeslagen.',
        dashboard:
            'Kies een startdatum en de bronnen, bekijk de boekingen vooraf en boek ze daarna in het boekhoudpakket.',
        ledgers: 'De grootboekrekeningen in het gekoppelde boekhoudpakket.',
        mutations: 'De boekingen die al in het boekhoudpakket staan.',
        rules: 'Hoe elke tegenpartij wordt geboekt: de grootboekrekening, de richting en de btw-code.',
        'run-detail':
            'Eén importrun: de stappen, de boekingen en wat er is geboekt.',
        runs: 'Elke importrun, met het voorbeeld en wat er is geboekt.',
        transactions:
            'Wat elke bron teruggaf, voordat er een boekingsregel is toegepast.',
        visualizations:
            'Bekijk geregistreerde geldstromen, het rendement per grootboekrekening en de boekingsactiviteit over je hele boekhoudgeschiedenis.',
    },
    ledgerCategories: {
        [LedgerCategory.Af]: 'Af te dragen btw',
        [LedgerCategory.Af6]: 'Af te dragen btw, laag tarief',
        [LedgerCategory.Af19]: 'Af te dragen btw, hoog tarief',
        [LedgerCategory.AfOverig]: 'Af te dragen btw, overig',
        [LedgerCategory.Bal]: 'Balans',
        [LedgerCategory.Btwrc]: 'Btw-rekening-courant',
        [LedgerCategory.Cred]: 'Crediteuren',
        [LedgerCategory.Deb]: 'Debiteuren',
        [LedgerCategory.Fin]: 'Liquide middelen',
        [LedgerCategory.Voor]: 'Voorbelasting',
        [LedgerCategory.Vw]: 'Winst en verlies',
    },
    ledgerPicker: {
        empty: 'Geen grootboekrekening gevonden.',
        placeholder: 'Kies grootboekrekening…',
        search: 'Grootboekrekeningen zoeken…',
    },
    loads: {
        bankAccounts: 'de bankrekeningen',
        connections: 'je koppelingen',
        filters: 'de filters voor inkomsten en uitgaven',
        latestBooking: 'de datum van je laatste boeking',
        ledgerMovements: 'de grootboekmutaties',
        ledgers: 'de grootboekrekeningen',
        mutationHistory: 'de mutatiegeschiedenis',
        postedBookings: 'wat er al is geboekt',
        rulePreview: 'het voorbeeld van de regel',
        rules: 'de boekingsregels',
        run: 'deze run',
        vatCodes: 'de btw-codes',
    },
    metadata: {
        index: 'Boekhoudimport',
        page: '{page} · Boekhoudimport',
        run: 'Run · {id} · Boekhoudimport',
    },
    mutationKinds: {
        [MutationKind.GeneralJournal]: 'Memoriaalboeking',
        [MutationKind.InvoicePaymentReceived]: 'Factuurbetaling ontvangen',
        [MutationKind.InvoicePaymentSent]: 'Factuurbetaling verstuurd',
        [MutationKind.InvoiceReceived]: 'Factuur ontvangen',
        [MutationKind.InvoiceSent]: 'Factuur verstuurd',
        [MutationKind.MoneyReceived]: 'Geld ontvangen',
        [MutationKind.MoneySent]: 'Geld uitgegeven',
        [MutationKind.Other]: 'Overige mutatie',
    },
    runInterrupted: 'Onderbroken, misschien geboekt',
    runStatus: {
        failed: 'Mislukt',
        partial: 'Deels geboekt',
        planned: 'Gepland',
        posted: 'Geboekt',
        posting: 'Wordt geboekt',
    },
    section: 'De boekhouding',
    vatCodes: {
        [VatCode.AfstVerk]: 'Afstandsverkopen',
        [VatCode.Afw]: 'Afwijkend',
        [VatCode.AfwVerk]: 'Afwijkend verkoop',
        [VatCode.BiEuInk]: 'Inkoop binnen de EU',
        [VatCode.BiEuVerk]: 'Verkoop binnen de EU',
        [VatCode.BiEuVerkD]: 'Verkoop binnen de EU (digitaal)',
        [VatCode.BuEuInk]: 'Inkoop buiten de EU',
        [VatCode.BuEuVerk]: 'Verkoop buiten de EU',
        [VatCode.Geen]: 'Geen btw',
        [VatCode.HoogInk21]: 'Inkoop 21%',
        [VatCode.HoogVerk21]: 'Verkoop 21%',
        [VatCode.LaagInk9]: 'Inkoop 9%',
        [VatCode.LaagVerk9]: 'Verkoop 9%',
        [VatCode.VerlInk]: 'Btw verlegd inkoop',
        [VatCode.VerlVerk]: 'Btw verlegd verkoop',
        [VatCode.VerlVerkL9]: 'Btw verlegd verkoop 9%',
    },
};
