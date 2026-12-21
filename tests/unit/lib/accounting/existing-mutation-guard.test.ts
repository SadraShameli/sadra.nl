import { describe, expect, it } from 'vitest';

import type { TaxCodeCatalog } from '~/lib/accounting/core/tax-code';
import type { Booking } from '~/lib/accounting/core/types';
import type {
    PostBookingResult,
    ProviderLedger,
    ProviderMutation,
    ProviderMutationHistory,
    ProviderSession,
} from '~/lib/accounting/providers/provider';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { ExternalId, LedgerId } from '~/lib/accounting/core/ids';
import { ExistingMutationGuard } from '~/lib/accounting/providers/ExistingMutationGuard';
import { MutationHistoryCoverage } from '~/lib/accounting/providers/provider';

const PAYOUTS = LedgerId('48217305');
const OTHER_LEDGER = LedgerId('1');
const BANK = LedgerId('51974061');
const NONE: ReadonlySet<string> = new Set();

class ListingSession implements ProviderSession {
    constructor(private readonly mutations: ProviderMutation[]) {}

    async close(): Promise<void> {
        await Promise.resolve();
    }

    async countMutations(): Promise<null | number> {
        await Promise.resolve();
        return null;
    }

    async latestMutationDate(): Promise<null | string> {
        await Promise.resolve();
        return null;
    }

    async listLedgers(): Promise<ProviderLedger[]> {
        await Promise.resolve();
        return [];
    }

    listAllMutations(): Promise<ProviderMutationHistory> {
        return Promise.resolve({
            coverage: MutationHistoryCoverage.AllMutations,
            mutations: [],
        });
    }

    async listMutations(): Promise<ProviderMutation[]> {
        await Promise.resolve();
        return this.mutations;
    }

    postBooking(): Promise<PostBookingResult> {
        return Promise.reject(new Error('unused'));
    }

    taxCodes(): Promise<TaxCodeCatalog> {
        return Promise.reject(new Error('unused'));
    }
}

function booking(fields: Partial<Booking> = {}): Booking {
    return {
        amountEur: 1948.98,
        bank: { id: BANK, label: 'Wise USD' },
        counterpartLedger: { id: PAYOUTS, label: 'Payouts' },
        counterpartName: 'Tradeify',
        date: isoDateSchema.parse('2026-11-03'),
        direction: 'IN',
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('USD'),
        taxCode: 'BUEU_VERK',
        txnId: 'rise:1',
        ...fields,
    };
}

function load(
    mutations: ProviderMutation[],
    bookings: Booking[],
    own: ReadonlySet<string> = NONE,
): Promise<ExistingMutationGuard> {
    return ExistingMutationGuard.load(
        new ListingSession(mutations),
        bookings,
        own,
    );
}

function mutation(fields: Partial<ProviderMutation> = {}): ProviderMutation {
    return {
        amount: 1948.98,
        date: '2026-11-06',
        description: null,
        externalId: ExternalId('99'),
        ledgerId: BANK,
        paymentReference: 'wise-in-1',
        rows: [
            {
                amount: 1948.98,
                description: null,
                ledgerId: PAYOUTS,
                vatCode: null,
            },
        ],
        type: '5',
        ...fields,
    };
}

describe('ExistingMutationGuard', () => {
    it('flags a payout the backend already holds under a different reference', async () => {
        const guard = await load([mutation()], [booking()]);

        expect(guard.findDuplicate(booking())?.externalId).toBe('99');
    });

    it('ignores mutations on another ledger, with another amount, or outside the window', async () => {
        const guard = await load(
            [
                mutation({
                    rows: [
                        {
                            amount: 1948.98,
                            description: null,
                            ledgerId: OTHER_LEDGER,
                            vatCode: null,
                        },
                    ],
                }),
                mutation({
                    rows: [
                        {
                            amount: 10,
                            description: null,
                            ledgerId: PAYOUTS,
                            vatCode: null,
                        },
                    ],
                }),
                mutation({ date: '2026-11-07' }),
            ],
            [booking()],
        );

        expect(guard.findDuplicate(booking())).toBeUndefined();
    });

    it('does not check outgoing bookings', async () => {
        const out = booking({ direction: 'OUT' });
        const guard = await load([mutation()], [out]);

        expect(guard.findDuplicate(out)).toBeUndefined();
    });

    it('does not block a booking on the mutation its own earlier attempt created', async () => {
        const guard = await load(
            [mutation({ externalId: ExternalId('55') })],
            [booking()],
            new Set(['55']),
        );

        expect(guard.findDuplicate(booking())).toBeUndefined();
    });

    it('does not block a booking on a mutation that carries its own txnId as reference', async () => {
        const guard = await load(
            [mutation({ paymentReference: 'rise:1' })],
            [booking()],
        );

        expect(guard.findDuplicate(booking())).toBeUndefined();
    });

    it('refuses to check when the lookup is as large as its cap, instead of missing duplicates', async () => {
        const many = Array.from({ length: 2000 }, () => mutation());

        await expect(load(many, [booking()])).rejects.toThrow(
            /more than can be checked/,
        );
    });
});
