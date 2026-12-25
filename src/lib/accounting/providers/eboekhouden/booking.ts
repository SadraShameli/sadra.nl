import type { Booking } from '~/lib/accounting/core/types';
import type { CreateMutationRequestPayload } from '~/lib/accounting/providers/eboekhouden/schemas';

import {
    bookingDescription,
    shortBookingDescription,
    shortPaymentReference,
} from '~/lib/accounting/core/BookingReference';
import { isRefundBooking } from '~/lib/accounting/core/isRefundBooking';
import {
    InExVat,
    MutationType,
    parseVatCode,
    requiresExcludingVat,
} from '~/lib/accounting/providers/eboekhouden/enums';

export function bookingToMutationPayload(
    booking: Booking,
): CreateMutationRequestPayload {
    const vatCode = parseVatCode(booking.taxCode);
    const inExVat = requiresExcludingVat(vatCode)
        ? InExVat.Excluding
        : InExVat.Including;
    const isRefund = isRefundBooking(booking);
    const type =
        isRefund || booking.direction === 'OUT'
            ? MutationType.MoneySent
            : MutationType.MoneyReceived;
    const amount = isRefund ? -booking.amountEur : booking.amountEur;
    return {
        checkPaymentReference: true,
        date: booking.date,
        description: shortBookingDescription(booking),
        inExVat,
        ledgerId: Number(booking.bank.id),
        paymentReference: shortPaymentReference(booking),
        rows: [
            {
                amount,
                description: bookingDescription(booking),
                ledgerId: Number(booking.counterpartLedger.id),
                vatCode,
            },
        ],
        type,
    };
}
