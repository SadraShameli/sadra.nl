export const visualizationMessages = {
    bookings: {
        activityAll:
            'Every mutation in the selected dates, including general journals.',
        activityInvoices:
            'Purchase and external sales invoices supplied by this connection.',
        activityTitle: 'Booking activity',
        byLedgerDescription:
            'Number of mutations assigned to each primary ledger.',
        byLedgerTitle: 'Most active ledgers',
        byTypeDescription: 'Number of mutations of each booking type.',
        byTypeTitle: 'Mutation types',
        invoicesDescription:
            'Invoices by issue date. Payments are shown in recorded money movement.',
        invoicesTitle: 'Invoice activity',
        ledger: 'Ledger {ledgerId}',
        missingInvoiceAmounts:
            '{count, plural, one {# invoice entry} other {# invoice entries}} without an amount in euros. Totals use entries with known amounts.',
        mutations: 'Mutations',
        purchaseInvoices: 'Purchase invoices',
        salesInvoices: 'Sales invoices',
        unassigned: 'Unassigned ledger',
    },
    chart: {
        category: 'Category',
        dataOf: '{title} data',
        period: 'Period',
        rank: 'Rank',
        rankingChart: '{title} chart',
        rankingEmpty: 'No activity in this period.',
        rankingValues: '{title} values',
        returnUnavailable: 'Return is unavailable for these periods.',
        seriesOf: '{title} series',
        shareNote: 'Share of absolute values for the displayed categories.',
        shareZero: 'All displayed values are zero.',
        showAll: 'Show all {count}',
        showFewer: 'Show fewer',
        unavailable: 'Unavailable',
        value: 'Value',
        viewData: 'View data',
        viewDataFor: 'View data for {title}',
    },
    chartTypes: {
        groups: {
            all: 'All charts',
            breakdowns: 'Breakdowns',
            trends: 'Trends',
        },
        hints: {
            all: 'Applies to all charts.',
            breakdowns:
                'Applies to breakdowns. Trend charts use their defaults.',
            trends: 'Applies to trend charts. Breakdowns use ranked lists.',
        },
        label: 'Chart type',
        views: {
            area: 'Area',
            bar: 'Horizontal bar',
            column: 'Column',
            default: 'Default',
            donut: 'Donut',
            dots: 'Dots',
            line: 'Line',
            pie: 'Pie',
            'step-area': 'Stepped area',
            'step-line': 'Stepped line',
        },
    },
    dashboard: {
        availableHistory: 'Available history {range}',
        connectionsFailed: 'Could not load accounting connections',
        emptyDescription:
            'Visualizations will appear once this connection has mutations.',
        emptyTitle: 'No mutations available',
        filtersFailed: 'Could not load the income and spending filters',
        historyFailed: 'Could not read mutation history',
        historyTitle: 'Booking history',
        ledgersFailed: 'Could not read ledger movements',
        ledgersLoading: 'Loading ledger movements',
        ledgersTitle: 'Ledger movements',
        ledgersUnavailable:
            'This provider supplies mutation history. Ledger movement reports are unavailable on this connection.',
        ledgersUnavailableTitle: 'Ledger movements unavailable',
        profitLoss: 'Profit and loss',
        refresh: 'Refresh data',
        refreshing: 'Refreshing data',
        returns: 'Returns',
        tabs: {
            Bookings: 'Bookings',
            Ledgers: 'Ledgers',
            Overview: 'Overview',
            Returns: 'Returns',
        },
        tabsLabel: 'Accounting visualizations',
        tryAgain: 'Try again',
    },
    dates: {
        allTime: 'All time',
        apply: 'Apply dates',
        chooseCustom: 'Choose custom dates',
        custom: 'Custom range',
        customDates: 'Custom dates, {dates}',
        filters: 'Accounting chart filters',
        fullYear: 'Full year',
        groupBy: 'Group by',
        groupings: {
            day: 'Day',
            month: 'Month',
            quarter: 'Quarter',
            week: 'Week',
            year: 'Year',
        },
        period: 'Period',
        range: 'Date range',
    },
    ledgers: {
        bookedIncome: 'Booked income',
        bookedNet: 'Booked net',
        bookedSpending: 'Booked spending',
        cashAccounts: 'Cash accounts',
        cashAccountsDescription:
            'Net change in each liquid asset account during the selected dates.',
        cashAndVat: 'Cash and VAT',
        chooseIncome: 'Choose income ledgers',
        chooseLedgers: 'Choose ledgers to show this chart.',
        chooseSpending: 'Choose spending ledgers',
        cumulativeDescription:
            'Running EUR totals and return on cumulative spending from the start of the selected dates.',
        cumulativeTitle: 'Cumulative returns',
        income: 'Income',
        incomeAndSpending: 'Income and spending',
        incomeByLedger: 'Income by ledger',
        incomeByLedgerDescription:
            'Net credit movement in the selected income accounts.',
        incomeDescription:
            'Credits less debits on the selected income ledgers.',
        incomeLedgers: 'Income ledgers',
        incomeReturnDescription:
            'Net bookings for the selected ledgers in each interval. Return uses the percentage axis.',
        incomeReturnTitle: 'Income, spending and return',
        ledger: 'Ledger {code}',
        liquidDescription:
            'Change across liquid asset accounts. Transfers may span reporting dates.',
        liquidMovement: 'Net liquid-account movement',
        netResult: 'Net result',
        profitLoss: 'Profit and loss',
        profitLossByLedger: 'Profit and loss by ledger',
        profitLossByLedgerDescription:
            'Signed result by profit-and-loss ledger. Credits are positive.',
        profitLossDescription:
            'Credits less debits across all profit-and-loss accounts.',
        retryFilters: 'Retry ledger filters',
        returnCalculation: 'Return calculation',
        returnChoose:
            'Choose the profit-and-loss ledgers used for income, spending, and return. Suggestions use each ledger’s net posting over the full available history.',
        returnFormula:
            'Return equals (income minus spending) divided by net spending. Select both ledger groups and a period with positive net spending to see a percentage.',
        returnOnSpending: 'Return on spending',
        runningIncome: 'Running income',
        runningNet: 'Running net',
        runningReturn: 'Running return',
        runningSpending: 'Running spending',
        spending: 'Spending',
        spendingByLedger: 'Spending by ledger',
        spendingByLedgerDescription:
            'Net debit movement in the selected spending accounts.',
        spendingDescription:
            'Debits less credits on the selected spending ledgers.',
        spendingLedgers: 'Spending ledgers',
        useSuggested: 'Use suggested ledgers',
        vatDescription:
            'Posted tax-account movements. Debits are positive and credits are negative.',
        vatTitle: 'VAT ledger movements',
    },
    overview: {
        missingPaymentAmounts:
            '{count, plural, one {# payment entry} other {# payment entries}} without an amount in euros. Totals use entries with known amounts.',
        movementDescription:
            'Invoice payments and direct money movements by booking date. Transfers and signed corrections can be included.',
        movementTitle: 'Recorded money movement',
        mutations: 'Mutations',
        netMovement: 'Net movement',
        noAmountsDescription:
            'Payment amounts appear when the provider supplies them for the selected dates.',
        noAmountsTitle: 'No payment amounts',
        payments: 'Recorded payments',
        receipts: 'Recorded receipts',
        recordedNet: 'Net recorded movement',
        runningDescription:
            'Running sum of recorded receipts less payments from the start of this period.',
        runningNet: 'Running net movement',
    },
    periods: {
        quarter: 'Q{quarter} {year}',
        span: '{from} to {to}',
    },
} as const;
