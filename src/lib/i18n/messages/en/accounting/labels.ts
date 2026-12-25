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
    dialogs: {
        create: { pending: 'Adding…', submit: 'Add' },
        edit: { pending: 'Saving…', submit: 'Save changes' },
    },
    directions: { IN: 'In', OUT: 'Out' },
    leads: {
        connections: 'Your banks, cards and accounting software.',
        dashboard: 'Read your transactions, check the bookings and post them.',
        ledgers: 'The ledger accounts in your accounting software.',
        mutations: 'Everything already booked in your accounting software.',
        rules: 'How each counterpart is booked.',
        'run-detail': 'The bookings of this import.',
        runs: 'Every import, newest first.',
        transactions:
            'All transactions of your banks and cards, not booked yet.',
        visualizations: 'Your income, spending and bookings in charts.',
    },
    ledgerCategories: LEDGER_CATEGORY_LABEL,
    ledgerPicker: {
        empty: 'No ledger found.',
        placeholder: 'Select ledger…',
        search: 'Search ledgers',
    },
    loads: {
        bankAccounts: 'the bank accounts',
        connections: 'your connections',
        filters: 'the income and spending filters',
        latestBooking: 'the date of your latest booking',
        ledgerMovements: 'the ledger movements',
        ledgers: 'the ledger accounts',
        mutationHistory: 'the mutation history',
        postedBookings: 'what was already posted',
        rulePreview: 'the rule preview',
        rules: 'the booking rules',
        run: 'this import',
        vatCodes: 'the VAT codes',
    },
    metadata: {
        index: 'Accounting',
        page: '{page} · Accounting',
        run: 'Import {id} · Accounting',
    },
    mutationKinds: {
        [MutationKind.GeneralJournal]: 'General journal entry',
        [MutationKind.InvoicePaymentReceived]: 'Invoice payment received',
        [MutationKind.InvoicePaymentSent]: 'Invoice payment sent',
        [MutationKind.InvoiceReceived]: 'Invoice received',
        [MutationKind.InvoiceSent]: 'Invoice sent',
        [MutationKind.MoneyReceived]: 'Money received',
        [MutationKind.MoneySent]: 'Money sent',
        [MutationKind.Other]: 'Other mutation',
    },
    runInterrupted: 'Interrupted, may be posted',
    runStatus: {
        failed: 'Failed',
        partial: 'Partly posted',
        planned: 'Planned',
        posted: 'Posted',
        posting: 'Posting',
    },
    section: 'Accounting',
    vatCodes: VAT_CODE_LABEL,
} as const;
