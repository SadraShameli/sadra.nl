import { describe, expect, it } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { ExternalId, LedgerId } from '~/lib/accounting/core/ids';
import {
    postedEarlier,
    type PostedImport,
} from '~/lib/accounting/runs/postedEarlier';

const POSTED = { externalId: ExternalId('1'), status: 'posted' } as const;

function booking(txnId: string, ledger: string): Booking {
    return {
        amountEur: 50,
        bank: { id: LedgerId('1'), label: 'Wise' },
        counterpartLedger: { id: LedgerId(ledger), label: ledger },
        counterpartName: 'Adobe',
        date: isoDateSchema.parse('2026-02-01'),
        direction: 'OUT',
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('EUR'),
        taxCode: 'GEEN',
        txnId,
    };
}

function importOn(
    day: string,
    ledger: string,
    outcomes: PostedImport['outcomes'],
): PostedImport {
    return {
        bookings: [booking('card-1', ledger), booking('card-2', ledger)],
        createdAt: new Date(day),
        outcomes,
    };
}

describe('postedEarlier', () => {
    it('gives the import and ledger that first posted a booking', () => {
        expect(
            postedEarlier(
                [booking('card-1', '4500'), booking('card-2', '4500')],
                [
                    importOn('2026-01-01', '4400', {
                        'card-1': { error: 'refused', status: 'failed' },
                    }),
                    importOn('2026-02-01', '4600', { 'card-1': POSTED }),
                    importOn('2026-03-01', '4500', { 'card-1': POSTED }),
                ],
            ),
        ).toEqual({
            'card-1': { importedAt: new Date('2026-02-01'), ledger: '4600' },
        });
    });

    it('says nothing about bookings that are not in this import', () => {
        expect(
            postedEarlier(
                [booking('card-9', '4500')],
                [importOn('2026-02-01', '4600', { 'card-1': POSTED })],
            ),
        ).toEqual({});
    });
});
