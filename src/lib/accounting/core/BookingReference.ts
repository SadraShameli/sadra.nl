import { createHash } from 'node:crypto';

import type { Booking } from '~/lib/accounting/core/types';

import { PART_SEPARATOR } from '~/lib/accounting/core/BookingDescription';

const NOTE_SEPARATOR = ' + ';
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
    return describedWithin(booking.txnId, booking, DESCRIPTION_MAX_LENGTH);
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
        ? describedWithin(key, booking, SHORT_MAX_LENGTH)
        : key;
}

export function shortPaymentReference({ txnId }: Booking): string {
    return txnId.slice(0, SHORT_MAX_LENGTH);
}

function cutAtWord(text: string, limit: number): string {
    if (text.length <= limit) return text;
    const wordEnd = text.lastIndexOf(' ', limit);
    return text.slice(0, wordEnd > 0 ? wordEnd : limit);
}

function describedWithin(
    key: string,
    { bank, counterpartName, notes }: Booking,
    limit: number,
): string {
    const start = `${key}${PART_SEPARATOR}`;
    if (start.length >= limit) return key.slice(0, limit);
    const name = cutAtWord(counterpartName, limit - start.length);
    let description = `${start}${name}`;
    if (name !== counterpartName) return description;
    const additions = [
        `${PART_SEPARATOR}${bank.label}`,
        ...notes.map(
            (note, index) =>
                `${index === 0 ? PART_SEPARATOR : NOTE_SEPARATOR}${note}`,
        ),
    ];
    for (const addition of additions) {
        if (description.length + addition.length > limit) break;
        description += addition;
    }
    return description;
}
