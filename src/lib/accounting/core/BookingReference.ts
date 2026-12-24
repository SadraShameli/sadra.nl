import { createHash } from 'node:crypto';

import type { Booking } from '~/lib/accounting/core/types';

const PART_SEPARATOR = ' | ';
const DESCRIPTION_MAX_LENGTH = 255;
const SHORT_MAX_LENGTH = 50;
const DIGEST_LENGTH = 12;
const DIGEST_MARK = '#';

export interface ReferencedMutation {
    readonly description: null | string;
    readonly paymentReference: null | string;
    readonly rows: readonly { readonly description: null | string }[];
}

export function bookingDescription(booking: Booking): string {
    return [booking.txnId, ...describedParts(booking)]
        .join(PART_SEPARATOR)
        .slice(0, DESCRIPTION_MAX_LENGTH);
}

export function bookingKey({ txnId }: Booking): string {
    if (txnId.length <= SHORT_MAX_LENGTH) return txnId;
    const digest = createHash('sha256')
        .update(txnId)
        .digest('hex')
        .slice(0, DIGEST_LENGTH);
    const start = SHORT_MAX_LENGTH - DIGEST_LENGTH - DIGEST_MARK.length;
    return `${txnId.slice(0, start)}${DIGEST_MARK}${digest}`;
}

export function isMutationOf(
    mutation: ReferencedMutation,
    booking: Booking,
): boolean {
    const names = new Set([booking.txnId, bookingKey(booking)]);
    return (
        mutation.paymentReference === booking.txnId ||
        mutation.paymentReference === shortPaymentReference(booking) ||
        [mutation, ...mutation.rows].some(({ description }) =>
            description?.split(PART_SEPARATOR).some((part) => names.has(part)),
        )
    );
}

export function shortBookingDescription(booking: Booking): string {
    const key = bookingKey(booking);
    return key.length + PART_SEPARATOR.length < SHORT_MAX_LENGTH
        ? [key, ...describedParts(booking)]
              .join(PART_SEPARATOR)
              .slice(0, SHORT_MAX_LENGTH)
        : key;
}

export function shortPaymentReference({ txnId }: Booking): string {
    return txnId.slice(0, SHORT_MAX_LENGTH);
}

function describedParts(booking: Booking): string[] {
    return [
        booking.counterpartName,
        booking.bank.label,
        booking.notes.join(' + '),
    ];
}
