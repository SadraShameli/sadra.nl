import { MutationKind } from '~/lib/accounting/core/MutationKind';
import {
    LEDGER_CATEGORY_LABEL,
    VAT_CODE_LABEL,
} from '~/lib/accounting/providers/eboekhouden/enums';

export const labelMessages = {
    accountingBackend: 'accounting software',
    conversion: {
        ecb: '{currency} → EUR at {rate} (ECB)',
        eur: 'EUR, no conversion',
        fee: 'Fee {amount}',
        unsupported: 'Unsupported currency {currency}',
    },
    currencyPicker: {
        any: 'Any currency',
        empty: 'No currency found.',
        placeholder: 'Choose a currency',
        search: 'Search',
    },
    dialogs: {
        create: { pending: 'Adding…', submit: 'Add' },
        edit: { pending: 'Saving…', submit: 'Save' },
    },
    directions: { IN: 'In', OUT: 'Out' },
    leads: {
        connections:
            'Your banks, cards and accounting software. Keys are stored encrypted.',
        dashboard: 'Read your transactions, check the bookings and post them.',
        ledgers: 'The ledger accounts in your accounting software.',
        mutations: 'Everything already booked in your accounting software.',
        rules: 'The ledger and VAT code each counterpart is booked on.',
        runs: 'Every import, with what is ready and what is posted.',
        transactions:
            'All transactions of your banks and cards, not booked yet.',
        visualizations: 'Your income, spending and bookings in charts.',
    },
    ledgerCategories: LEDGER_CATEGORY_LABEL,
    ledgerPicker: {
        empty: 'No ledger found.',
        placeholder: 'Select ledger…',
        search: 'Search',
    },
    loads: {
        bankAccounts: 'the bank accounts',
        connections: 'your connections',
        entries: 'the entries',
        filters: 'the income and spending filters',
        imports: 'the imports',
        latestBooking: 'the date of your latest booking',
        ledgerMovements: 'the ledger movements',
        ledgers: 'the ledger accounts',
        mutationHistory: 'the entry history',
        postedBookings: 'what was already posted',
        rulePreview: 'the rule preview',
        rules: 'the booking rules',
        run: 'this import',
        transactions: 'the transactions',
        vatCodes: 'the VAT codes',
    },
    mutationKinds: {
        [MutationKind.GeneralJournal]: 'General journal entry',
        [MutationKind.InvoicePaymentReceived]: 'Invoice payment received',
        [MutationKind.InvoicePaymentSent]: 'Invoice payment sent',
        [MutationKind.InvoiceReceived]: 'Invoice received',
        [MutationKind.InvoiceSent]: 'Invoice sent',
        [MutationKind.MoneyReceived]: 'Money received',
        [MutationKind.MoneySent]: 'Money sent',
        [MutationKind.Other]: 'Other entry',
    },
    runStatus: {
        failed: 'Failed',
        interrupted: 'Interrupted, check it',
        partial: 'Partly posted',
        planned: 'Planned',
        posted: 'Posted',
        posting: 'Posting',
    },
    section: 'Accounting',
    vatCodes: VAT_CODE_LABEL,
} as const;
