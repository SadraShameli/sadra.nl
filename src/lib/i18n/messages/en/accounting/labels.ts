import { MutationKind } from '~/lib/accounting/core/MutationKind';
import {
    LEDGER_CATEGORY_LABEL,
    VAT_CODE_LABEL,
} from '~/lib/accounting/providers/eboekhouden/enums';

export const labelMessages = {
    accountingBackend: 'accounting backend',
    conversion: {
        ecb: '{currency} → EUR at {rate} (ECB)',
        eur: 'EUR, no conversion',
        fee: 'Fee {amount}',
        unsupported: 'Unsupported currency {currency}',
    },
    dialogs: {
        create: { pending: 'Creating…', submit: 'Create' },
        edit: { pending: 'Saving…', submit: 'Save changes' },
    },
    directions: { IN: 'In', OUT: 'Out' },
    leads: {
        connections:
            'The bank, card and accounting accounts the importer reads from and posts to. Their secrets are stored encrypted.',
        dashboard:
            'Pick a start date and the sources, preview the bookings, then post them to the accounting backend.',
        ledgers:
            'The ledger accounts held by the connected accounting backend.',
        mutations: 'The bookings the accounting backend already holds.',
        rules: 'How each counterpart is booked: its ledger, its direction and its tax code.',
        'run-detail':
            'One import run: its stages, its bookings and what was posted.',
        runs: 'Every import run, with what it previewed and what it posted.',
        transactions:
            'What each source returned, before any booking rule is applied.',
        visualizations:
            'Explore recorded money movement, ledger returns and booking activity across your accounting history.',
    },
    ledgerCategories: LEDGER_CATEGORY_LABEL,
    ledgerPicker: {
        empty: 'No ledger found.',
        placeholder: 'Select ledger…',
        search: 'Search ledgers…',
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
        run: 'this run',
        vatCodes: 'the VAT codes',
    },
    metadata: {
        index: 'Accounting Importer',
        page: '{page} · Accounting Importer',
        run: 'Run · {id} · Accounting Importer',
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
