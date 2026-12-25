import type { Booking } from '~/lib/accounting/core/types';

import { Eur } from '~/lib/accounting/core/money';

export interface BookingTotals {
    readonly inEur: number;
    readonly outEur: number;
    readonly resultEur: number;
}

export function bookingTotals(
    bookings: readonly Pick<Booking, 'amountEur' | 'direction'>[],
): BookingTotals {
    let moneyIn = Eur.zero();
    let moneyOut = Eur.zero();
    for (const { amountEur, direction } of bookings) {
        const amount = Eur.fromNumber(amountEur);
        if (direction === 'IN') moneyIn = Eur.add(moneyIn, amount);
        else moneyOut = Eur.add(moneyOut, amount);
    }
    return {
        inEur: Eur.toNumber(moneyIn),
        outEur: Eur.toNumber(moneyOut),
        resultEur: Eur.toNumber(Eur.subtract(moneyIn, moneyOut)),
    };
}
