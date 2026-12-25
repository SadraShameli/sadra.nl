import { afterEach, describe, expect, it, vi } from 'vitest';

import type { PostingAttempt } from '~/lib/accounting/providers/provider';

import { BookingPoster } from '~/lib/accounting/BookingPoster';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';
import { PostingLease } from '~/lib/accounting/runs/PostingLease';
import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';

vi.mock('server-only', () => ({}));

const inEnglish = errorTextIn(Locale.English);
const LEDGER = { id: LedgerId('1'), label: 'Ledger' };
const BOOKING = {
    amountEur: 10,
    bank: LEDGER,
    counterpartLedger: LEDGER,
    counterpartName: 'Payer',
    date: isoDateSchema.parse('2026-11-03'),
    direction: 'OUT' as const,
    notes: [],
    sourceCurrency: currencyCodeSchema.parse('EUR'),
    taxCode: 'GEEN',
    txnId: 'a',
};

class ShortLease extends PostingLease {
    override get stopsInMs(): number {
        return 5;
    }
}

function posterOf(postBooking: (attempt: PostingAttempt) => Promise<never>) {
    return new BookingPoster(
        {
            postBooking: (_booking: unknown, attempt: PostingAttempt) =>
                postBooking(attempt),
        } as never,
        { findDuplicate: () => Promise.resolve(undefined) } as never,
        new ShortLease(),
        {},
        'Books',
    );
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('BookingPoster at the time limit', () => {
    it('keeps a booking uncertain whose request is still open', async () => {
        const poster = posterOf((attempt) => {
            attempt.assertMaySend();
            return new Promise(() => undefined);
        });

        expect(await poster.post(BOOKING)).toMatchObject({
            mayBePosted: true,
            uncertainAt: expect.any(String) as string,
        });
    });

    it('leaves a booking untouched whose lookup is still open, and never sends it later', async () => {
        const late = Promise.withResolvers<undefined>();
        let lateAttempt: PostingAttempt | undefined;
        const poster = posterOf(async (attempt) => {
            lateAttempt = attempt;
            await late.promise;
            throw new Error('unused');
        });

        expect(await poster.post(BOOKING)).toBeNull();
        expect(inEnglish(poster.pausedBecause ?? '')).toContain(
            'The time for one attempt was over.',
        );

        vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 26_000);
        expect(() => lateAttempt?.assertMaySend()).toThrow(
            'The time for one attempt was over.',
        );
        late.resolve(undefined);
    });
});
