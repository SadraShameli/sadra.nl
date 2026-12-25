import { type visualizationMessages } from '~/lib/i18n/messages/en/accounting/visualizations';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchVisualizationMessages: Translated<
    typeof visualizationMessages
> = {
    bookings: {
        activityAll: 'Elke mutatie in deze periode.',
        activityInvoices: 'Inkoop- en verkoopfacturen in deze periode.',
        activityTitle: 'Boekingsactiviteit',
        byLedgerDescription: 'Aantal mutaties per grootboekrekening.',
        byLedgerTitle: 'Meest gebruikte grootboekrekeningen',
        byTypeDescription: 'Aantal mutaties per soort.',
        byTypeTitle: 'Soorten mutaties',
        invoicesDescription: 'Op factuurdatum.',
        missingInvoiceAmounts:
            '{count, plural, one {# factuur heeft} other {# facturen hebben}} geen bedrag in euro’s en {count, plural, one {telt} other {tellen}} niet mee in de totalen.',
        mutations: 'Mutaties',
        purchaseInvoices: 'Inkoopfacturen',
        salesInvoices: 'Verkoopfacturen',
        unassigned: 'Geen grootboekrekening',
        unknownLedger: 'Onbekende grootboekrekening',
    },
    chart: {
        bars: 'Staven',
        dataOf: 'Gegevens van {title}',
        hideData: 'Gegevens verbergen',
        hideDataFor: 'Gegevens verbergen van {title}',
        lines: 'Lijnen',
        period: 'Periode',
        rankingEmpty: 'Geen activiteit in deze periode.',
        searchPeriods: 'Periodes zoeken',
        seriesOf: 'Reeksen van {title}',
        showAll: 'Alle {count} tonen',
        showFewer: 'Minder tonen',
        styleOf: 'Soort grafiek van {title}',
        viewData: 'Gegevens bekijken',
        viewDataFor: 'Gegevens bekijken van {title}',
    },
    dashboard: {
        emptyDescription: 'De grafieken verschijnen zodra er boekingen zijn.',
        emptyTitle: 'Nog geen boekingen',
        historyTitle: 'Boekingsgeschiedenis',
        ledgersTitle: 'Grootboekmutaties',
        ledgersUnavailable:
            'Je boekhoudpakket deelt geen bedragen per grootboekrekening.',
        ledgersUnavailableTitle:
            'Bedragen per grootboekrekening niet beschikbaar',
        refresh: 'Gegevens vernieuwen',
        tabs: {
            Bookings: 'Boekingen',
            Ledgers: 'Grootboek',
            Overview: 'Overzicht',
            Returns: 'Rendement',
        },
        tabsLabel: 'Boekhoudvisualisaties',
    },
    dates: {
        allTime: 'Hele periode',
        chooseCustom: 'Kies eigen datums',
        custom: 'Eigen periode',
        customDates: 'Eigen datums, {dates}',
        filters: 'Filters voor boekhoudgrafieken',
        fullYear: 'Heel jaar',
        groupBy: 'Groeperen per',
        groupings: {
            day: 'Dag',
            month: 'Maand',
            quarter: 'Kwartaal',
            week: 'Week',
            year: 'Jaar',
        },
        range: 'Periode',
        shownDates: 'De cijfers hieronder zijn van {dates}.',
        yearPart: 'Deel van het jaar',
    },
    ledgers: {
        bookedIncome: 'Inkomsten',
        bookedNet: 'Resultaat',
        bookedNetInfo:
            'Geboekte inkomsten min uitgaven van de rekeningen die je hierboven kiest. Het verschil op Overzicht is een ander bedrag: het geld dat binnenkwam en uitging.',
        bookedSpending: 'Uitgaven',
        cashAccounts: 'Bankrekeningen',
        cashAccountsDescription:
            'Wat er in deze periode bij elke rekening is bijgekomen of afgegaan.',
        chooseIncomeFirst: 'Kies inkomstenrekeningen om dit te zien',
        chooseSpendingFirst: 'Kies uitgavenrekeningen om dit te zien',
        cumulativeDescription:
            'Opgeteld vanaf het begin van deze periode. Het rendement staat bij Gegevens bekijken.',
        cumulativeTitle: 'Inkomsten en uitgaven tot nu toe',
        income: 'Inkomsten',
        incomeByLedger: 'Inkomsten per grootboekrekening',
        incomeByLedgerDescription: 'Wat elke inkomstenrekening opbracht.',
        incomeDescription: 'Alle inkomstenrekeningen samen.',
        incomeLedgers: 'Inkomstenrekeningen',
        incomeReturnDescription:
            'Geboekte bedragen per periode. Het rendement staat bij Gegevens bekijken.',
        incomeReturnTitle: 'Inkomsten en uitgaven',
        ledger: 'Grootboekrekening {code}',
        ledgerCount: '{count, plural, one {# rekening} other {# rekeningen}}',
        liquidDescription:
            'Wat er bij al je rekeningen samen is bijgekomen of afgegaan.',
        liquidMovement: 'Verandering op de bank',
        netResult: 'Resultaat',
        netResultInfo:
            'Alle geboekte inkomsten min alle kosten. Dit is iets anders dan het geld dat binnenkwam en uitging.',
        noneChosen: 'Geen gekozen',
        profitLoss: 'Winst en verlies',
        profitLossByLedger: 'Winst en verlies per grootboekrekening',
        profitLossByLedgerDescription: 'Wat je overhoudt, per rekening.',
        profitLossDescription: 'Wat je overhoudt na alle kosten.',
        retryFilters: 'Filters opnieuw laden',
        returnFormula:
            'Rendement = (inkomsten − uitgaven) ÷ uitgaven. Zonder uitgaven is er geen percentage.',
        returnOnSpending: 'Rendement op uitgaven',
        runningIncome: 'Inkomsten tot nu toe',
        runningNet: 'Resultaat tot nu toe',
        runningReturn: 'Rendement tot nu toe',
        runningSpending: 'Uitgaven tot nu toe',
        selectAll: 'Alle',
        selectNone: 'Geen',
        spending: 'Uitgaven',
        spendingByLedger: 'Uitgaven per grootboekrekening',
        spendingByLedgerDescription:
            'Wat er op elke uitgavenrekening is uitgegeven.',
        spendingDescription: 'Alle uitgavenrekeningen samen.',
        spendingLedgers: 'Uitgavenrekeningen',
        useSuggested: 'Suggesties gebruiken',
        vatDescription:
            'Een min is btw die je moet betalen. Een plus is btw die je terugkrijgt of al hebt verrekend.',
        vatTitle: 'Btw',
    },
    overview: {
        missingPaymentAmounts:
            '{count, plural, one {# betaling heeft} other {# betalingen hebben}} geen bedrag in euro’s en {count, plural, one {telt} other {tellen}} niet mee in de totalen.',
        movementDescription:
            'Ontvangen en betaald geld op boekingsdatum. Overboekingen tussen je eigen rekeningen kunnen meetellen.',
        movementTitle: 'Geld in en uit',
        mutations: 'Mutaties',
        net: 'Verschil',
        netInfo:
            'Ontvangen geld min betaald geld. Het resultaat op Rendement is een ander bedrag: geboekte inkomsten min geboekte kosten.',
        noAmountsDescription: 'Betalingen in deze periode verschijnen hier.',
        noAmountsTitle: 'Geen betalingen',
        payments: 'Betaald',
        paymentsNotShared:
            'Je boekhoudpakket geeft hier geen betalingen door. De facturen staan bij Boekingen.',
        paymentsNotSharedTitle: 'Betalingen niet beschikbaar',
        receipts: 'Ontvangen',
        runningDescription:
            'Ontvangen min betaald, opgeteld vanaf het begin van deze periode.',
        runningNet: 'Verschil tot nu toe',
    },
    periods: {
        quarter: 'K{quarter} {year}',
        span: '{from} t/m {to}',
    },
};
