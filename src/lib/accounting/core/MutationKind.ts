import type { BookingDirection } from './types';

export enum MutationKind {
    GeneralJournal = 'General journal entry',
    InvoicePaymentReceived = 'Invoice payment received',
    InvoicePaymentSent = 'Invoice payment sent',
    InvoiceReceived = 'Invoice received',
    InvoiceSent = 'Invoice sent',
    MoneyReceived = 'Money received',
    MoneySent = 'Money sent',
    Other = 'Other mutation',
}

export const RECEIPT_KINDS: readonly MutationKind[] = [
    MutationKind.MoneyReceived,
    MutationKind.InvoicePaymentReceived,
];

export const PAYMENT_KINDS: readonly MutationKind[] = [
    MutationKind.MoneySent,
    MutationKind.InvoicePaymentSent,
];

export function moneyDirectionOf(kind: MutationKind): BookingDirection | null {
    if (RECEIPT_KINDS.includes(kind)) return 'IN';
    return PAYMENT_KINDS.includes(kind) ? 'OUT' : null;
}
