import { describe, expect, it } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';

import { isMutationOf } from '~/lib/accounting/core/BookingReference';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';
import { bookingToMutationPayload } from '~/lib/accounting/providers/eboekhouden/booking';
import {
    InExVat,
    MutationType,
    VatCode,
} from '~/lib/accounting/providers/eboekhouden/enums';

const baseBooking: Booking = {
    amountEur: 120.5,
    bank: { id: LedgerId('1'), label: 'Wise EUR' },
    counterpartLedger: { id: LedgerId('99'), label: 'Software' },
    counterpartName: 'Anthropic Ireland',
    date: isoDateSchema.parse('2026-02-01'),
    direction: 'OUT',
    notes: ['EUR+fee0.50'],
    sourceCurrency: currencyCodeSchema.parse('EUR'),
    taxCode: 'BI_EU_INK',
    txnId: 'TX-1234567890',
};

function long(end: string) {
    return bookingToMutationPayload({
        ...baseBooking,
        counterpartName: 'X'.repeat(250),
        txnId: `${'Y'.repeat(99)}${end}`,
    });
}

describe('bookingToMutationPayload', () => {
    it('emits MONEY_SENT for OUT and MONEY_RECEIVED for IN', () => {
        expect(bookingToMutationPayload(baseBooking).type).toBe(
            MutationType.MoneySent,
        );
        expect(
            bookingToMutationPayload({
                ...baseBooking,
                direction: 'IN',
            }).type,
        ).toBe(MutationType.MoneyReceived);
    });

    it('books money out that is still marked as a refund as the table shows it', () => {
        const payload = bookingToMutationPayload({
            ...baseBooking,
            isRefund: true,
        });
        expect(payload.type).toBe(MutationType.MoneySent);
        expect(payload.rows[0]?.amount).toBe(120.5);
    });

    it('marks reverse-charge bookings as inExVat=EX', () => {
        const payload = bookingToMutationPayload(baseBooking);
        expect(payload.inExVat).toBe(InExVat.Excluding);
    });

    it('puts the transaction id first in both descriptions', () => {
        const payload = bookingToMutationPayload(baseBooking);
        expect(payload.description).toBe(
            'TX-1234567890 | Anthropic Ireland | Wise EUR',
        );
        expect(payload.rows[0]?.description).toBe(
            'TX-1234567890 | Anthropic Ireland | Wise EUR | EUR+fee0.50',
        );
    });

    it.each([
        ['Spaces workspace', 'TX-1234567890 | Spaces workspace'],
        [
            'Hotels and accommodation abroad for conferences',
            'TX-1234567890 | Hotels and accommodation abroad',
        ],
    ])(
        'never ends the description of %s in the middle of a word',
        (counterpartName, description) => {
            const booking = {
                ...baseBooking,
                bank: {
                    id: LedgerId('1'),
                    label: '1020 Wise Business EUR',
                },
                counterpartName,
            };
            const payload = bookingToMutationPayload(booking);
            expect(payload.description).toBe(description);
            expect(
                isMutationOf(
                    {
                        description,
                        paymentReference: null,
                        rows: [],
                    },
                    booking,
                ),
            ).toBe(true);
        },
    );

    it('row description includes all notes when multiple conversions are joined', () => {
        const payload = bookingToMutationPayload({
            ...baseBooking,
            notes: ['USD@ECB1.1595', 'EUR+fee0.00'],
        });
        expect(payload.rows[0]?.description).toContain(
            'USD@ECB1.1595 + EUR+fee0.00',
        );
    });

    it('keeps the description and paymentReference within 50 characters, and two long ids apart', () => {
        expect(long('1').description).toHaveLength(50);
        expect(long('1').description).not.toBe(long('2').description);
        expect(long('1').paymentReference).toHaveLength(50);
        expect(long('1').rows[0]?.description).toHaveLength(255);
    });

    it('always sets checkPaymentReference', () => {
        expect(
            bookingToMutationPayload(baseBooking).checkPaymentReference,
        ).toBe(true);
    });

    it('posts a refund as a negative MONEY_SENT keeping the purchase VAT code', () => {
        const payload = bookingToMutationPayload({
            ...baseBooking,
            amountEur: 29.9,
            counterpartName: 'Apex Trader Funding',
            direction: 'IN',
            isRefund: true,
            taxCode: 'BU_EU_INK',
        });
        expect(payload.type).toBe(MutationType.MoneySent);
        expect(payload.rows[0]?.amount).toBe(-29.9);
        expect(payload.rows[0]?.vatCode).toBe(VatCode.BuEuInk);
    });
});
