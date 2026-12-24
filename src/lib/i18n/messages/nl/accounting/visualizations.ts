import { type visualizationMessages } from '~/lib/i18n/messages/en/accounting/visualizations';
import { type Translated } from '~/lib/i18n/messages/Translated';

export const dutchVisualizationMessages: Translated<
    typeof visualizationMessages
> = {
    bookings: {
        activityAll:
            'Elke mutatie in de gekozen periode, inclusief memoriaalboekingen.',
        activityInvoices:
            'Inkoopfacturen en externe verkoopfacturen uit deze koppeling.',
        activityTitle: 'Boekingsactiviteit',
        byLedgerDescription: 'Aantal mutaties per hoofdgrootboekrekening.',
        byLedgerTitle: 'Meest gebruikte grootboekrekeningen',
        byTypeDescription: 'Aantal mutaties per soort boeking.',
        byTypeTitle: 'Soorten mutaties',
        invoicesDescription:
            'Facturen op factuurdatum. Betalingen staan bij geregistreerde geldstromen.',
        invoicesTitle: 'Factuuractiviteit',
        ledger: 'Grootboekrekening {ledgerId}',
        missingInvoiceAmounts:
            '{count, plural, one {# factuurregel} other {# factuurregels}} zonder bedrag in euro’s. De totalen gebruiken regels met een bekend bedrag.',
        mutations: 'Mutaties',
        purchaseInvoices: 'Inkoopfacturen',
        salesInvoices: 'Verkoopfacturen',
        unassigned: 'Geen grootboekrekening',
    },
    chart: {
        category: 'Categorie',
        dataOf: 'Gegevens van {title}',
        period: 'Periode',
        rank: 'Plaats',
        rankingChart: 'Grafiek van {title}',
        rankingEmpty: 'Geen activiteit in deze periode.',
        rankingValues: 'Waarden van {title}',
        returnUnavailable:
            'Het rendement is niet beschikbaar voor deze periodes.',
        seriesOf: 'Reeksen van {title}',
        shareNote:
            'Aandeel van de absolute waarden in de getoonde categorieën.',
        shareZero: 'Alle getoonde waarden zijn nul.',
        showAll: 'Alle {count} tonen',
        showFewer: 'Minder tonen',
        unavailable: 'Niet beschikbaar',
        value: 'Waarde',
        viewData: 'Gegevens bekijken',
        viewDataFor: 'Gegevens bekijken van {title}',
    },
    chartTypes: {
        groups: {
            all: 'Alle grafieken',
            breakdowns: 'Verdelingen',
            trends: 'Trends',
        },
        hints: {
            all: 'Geldt voor alle grafieken.',
            breakdowns:
                'Geldt voor verdelingen. Trendgrafieken gebruiken hun standaardweergave.',
            trends: 'Geldt voor trendgrafieken. Verdelingen gebruiken ranglijsten.',
        },
        label: 'Soort grafiek',
        views: {
            area: 'Vlak',
            bar: 'Liggende staaf',
            column: 'Kolom',
            default: 'Standaard',
            donut: 'Ring',
            dots: 'Punten',
            line: 'Lijn',
            pie: 'Taart',
            'step-area': 'Getrapt vlak',
            'step-line': 'Getrapte lijn',
        },
    },
    dashboard: {
        availableHistory: 'Beschikbare geschiedenis {range}',
        connectionsFailed: 'De boekhoudkoppelingen konden niet worden geladen',
        emptyDescription:
            'De visualisaties verschijnen zodra deze koppeling mutaties heeft.',
        emptyTitle: 'Geen mutaties beschikbaar',
        filtersFailed:
            'De filters voor inkomsten en uitgaven konden niet worden geladen',
        historyFailed: 'De mutatiegeschiedenis kon niet worden gelezen',
        historyTitle: 'Boekingsgeschiedenis',
        ledgersFailed: 'De grootboekmutaties konden niet worden gelezen',
        ledgersLoading: 'Grootboekmutaties laden',
        ledgersTitle: 'Grootboekmutaties',
        ledgersUnavailable:
            'Dit pakket levert mutatiegeschiedenis. Rapporten met grootboekmutaties zijn niet beschikbaar voor deze koppeling.',
        ledgersUnavailableTitle: 'Grootboekmutaties niet beschikbaar',
        profitLoss: 'Winst en verlies',
        refresh: 'Gegevens vernieuwen',
        refreshing: 'Gegevens worden vernieuwd',
        returns: 'Rendement',
        tabs: {
            Bookings: 'Boekingen',
            Ledgers: 'Grootboek',
            Overview: 'Overzicht',
            Returns: 'Rendement',
        },
        tabsLabel: 'Boekhoudvisualisaties',
        tryAgain: 'Opnieuw proberen',
    },
    dates: {
        allTime: 'Hele geschiedenis',
        apply: 'Datums toepassen',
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
        period: 'Periode',
        range: 'Datumbereik',
    },
    ledgers: {
        bookedIncome: 'Geboekte inkomsten',
        bookedNet: 'Netto geboekt',
        bookedSpending: 'Geboekte uitgaven',
        cashAccounts: 'Liquide middelen',
        cashAccountsDescription:
            'Nettowijziging per rekening voor liquide middelen in de gekozen periode.',
        cashAndVat: 'Liquide middelen en btw',
        chooseIncome: 'Kies inkomstenrekeningen',
        chooseLedgers: 'Kies grootboekrekeningen om deze grafiek te tonen.',
        chooseSpending: 'Kies uitgavenrekeningen',
        cumulativeDescription:
            'Oplopende totalen in EUR en het rendement op de cumulatieve uitgaven vanaf het begin van de gekozen periode.',
        cumulativeTitle: 'Cumulatief rendement',
        income: 'Inkomsten',
        incomeAndSpending: 'Inkomsten en uitgaven',
        incomeByLedger: 'Inkomsten per grootboekrekening',
        incomeByLedgerDescription:
            'Netto creditmutatie op de gekozen inkomstenrekeningen.',
        incomeDescription:
            'Credit min debet op de gekozen inkomstenrekeningen.',
        incomeLedgers: 'Inkomstenrekeningen',
        incomeReturnDescription:
            'Nettoboekingen op de gekozen grootboekrekeningen per interval. Het rendement gebruikt de procentas.',
        incomeReturnTitle: 'Inkomsten, uitgaven en rendement',
        ledger: 'Grootboekrekening {code}',
        liquidDescription:
            'Wijziging over alle rekeningen voor liquide middelen. Overboekingen kunnen over meerdere rapportagedatums lopen.',
        liquidMovement: 'Nettomutatie liquide middelen',
        netResult: 'Nettoresultaat',
        profitLoss: 'Winst en verlies',
        profitLossByLedger: 'Winst en verlies per grootboekrekening',
        profitLossByLedgerDescription:
            'Resultaat met plus- of minteken per winst-en-verliesrekening. Credit is positief.',
        profitLossDescription:
            'Credit min debet over alle winst-en-verliesrekeningen.',
        retryFilters: 'Filters opnieuw laden',
        returnCalculation: 'Berekening rendement',
        returnChoose:
            'Kies de winst-en-verliesrekeningen voor inkomsten, uitgaven en rendement. De suggesties gebruiken het nettosaldo dat per grootboekrekening is geboekt over de hele beschikbare geschiedenis.',
        returnFormula:
            'Het rendement is (inkomsten min uitgaven) gedeeld door de netto-uitgaven. Kies beide groepen grootboekrekeningen en een periode met positieve netto-uitgaven om een percentage te zien.',
        returnOnSpending: 'Rendement op uitgaven',
        runningIncome: 'Oplopende inkomsten',
        runningNet: 'Oplopend netto',
        runningReturn: 'Oplopend rendement',
        runningSpending: 'Oplopende uitgaven',
        spending: 'Uitgaven',
        spendingByLedger: 'Uitgaven per grootboekrekening',
        spendingByLedgerDescription:
            'Netto debetmutatie op de gekozen uitgavenrekeningen.',
        spendingDescription:
            'Debet min credit op de gekozen uitgavenrekeningen.',
        spendingLedgers: 'Uitgavenrekeningen',
        useSuggested: 'Suggesties gebruiken',
        vatDescription:
            'Geboekte mutaties op btw-rekeningen. Debet is positief en credit is negatief.',
        vatTitle: 'Btw-mutaties in het grootboek',
    },
    overview: {
        missingPaymentAmounts:
            '{count, plural, one {# betalingsregel} other {# betalingsregels}} zonder bedrag in euro’s. De totalen gebruiken regels met een bekend bedrag.',
        movementDescription:
            'Factuurbetalingen en directe geldstromen op boekingsdatum. Overboekingen en correcties met een plus- of minteken kunnen zijn meegeteld.',
        movementTitle: 'Geregistreerde geldstromen',
        mutations: 'Mutaties',
        netMovement: 'Nettomutatie',
        noAmountsDescription:
            'Betaalbedragen verschijnen als het pakket ze levert voor de gekozen periode.',
        noAmountsTitle: 'Geen betaalbedragen',
        payments: 'Geregistreerde betalingen',
        receipts: 'Geregistreerde ontvangsten',
        recordedNet: 'Netto geregistreerde geldstroom',
        runningDescription:
            'Oplopend totaal van geregistreerde ontvangsten min betalingen vanaf het begin van deze periode.',
        runningNet: 'Oplopende nettomutatie',
    },
    periods: {
        quarter: 'K{quarter} {year}',
        span: '{from} t/m {to}',
    },
};
