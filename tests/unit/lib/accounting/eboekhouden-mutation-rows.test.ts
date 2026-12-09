import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';
import { eboekhoudenProvider } from '~/lib/accounting/providers/eboekhouden/provider';
import { ExistingMutationGuard } from '~/lib/accounting/providers/ExistingMutationGuard';

import { FakeEBoekhoudenApi } from './eboekhouden-fake-api';

const PAYOUTS = 48_217_305;
const NONE: ReadonlySet<string> = new Set();

const LEDGER = [
    {
        date: '2026-03-10',
        id: 1,
        rows: [{ amount: 639.98, ledgerId: PAYOUTS }],
    },
    { date: '2026-03-11', id: 2, rows: [{ amount: 12, ledgerId: 1 }] },
];

function payout(): Booking {
    return {
        amountEur: 639.98,
        bank: { id: LedgerId('51974018'), label: 'Wise EUR' },
        counterpartLedger: { id: LedgerId(String(PAYOUTS)), label: 'Payouts' },
        counterpartName: 'Apex Trader Funding',
        date: isoDateSchema.parse('2026-03-09'),
        direction: 'IN',
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('EUR'),
        taxCode: 'BU_EU_VERK',
        txnId: 'plane:2026-03-10:EUR:USD:745.00',
    };
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('eBoekhouden mutation rows', () => {
    it('leaves rows out of a plain listing', async () => {
        const api = FakeEBoekhoudenApi.serve(LEDGER);
        const session = await eboekhoudenProvider.openSession({
            secret: 'plain-list',
        });

        const found = await session.listMutations({ limit: 10 });
        await session.close();

        expect(found.flatMap((mutation) => mutation.rows)).toEqual([]);
        expect(api.detailRequests).toEqual([]);
    });

    it('fills rows from the mutation detail when asked', async () => {
        FakeEBoekhoudenApi.serve(LEDGER);
        const session = await eboekhoudenProvider.openSession({
            secret: 'with-rows',
        });

        const found = await session.listMutations({
            includeRows: true,
            limit: 10,
        });
        await session.close();

        expect(found.map((mutation) => mutation.rows.length)).toEqual([1, 1]);
    });

    it('lets the duplicate guard see a payout the real listing shape hides', async () => {
        FakeEBoekhoudenApi.serve(LEDGER);
        const session = await eboekhoudenProvider.openSession({
            secret: 'guard-real-shape',
        });

        const guard = await ExistingMutationGuard.load(
            session,
            [payout()],
            NONE,
        );
        await session.close();

        expect(guard.findDuplicate(payout())?.externalId).toBe('1');
    });
});
