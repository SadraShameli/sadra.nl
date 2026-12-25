import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';

import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId } from '~/lib/accounting/core/ids';
import { eboekhoudenProvider } from '~/lib/accounting/providers/eboekhouden/provider';

import { EBoekhoudenPostingServer } from './eboekhouden-posting-server';
import { firstAttempt } from './postingAttempt';

const LONG_REFERENCE = `rise:${'a'.repeat(64)}`;

function booking(txnId: string): Booking {
    const ledger = { id: LedgerId('1'), label: 'Bank' };
    return {
        amountEur: 50,
        bank: ledger,
        counterpartLedger: ledger,
        counterpartName: 'Topstep',
        date: isoDateSchema.parse('2026-02-01'),
        direction: 'OUT',
        notes: [],
        sourceCurrency: currencyCodeSchema.parse('EUR'),
        taxCode: 'GEEN',
        txnId,
    };
}

async function post(txnId: string): Promise<string> {
    const session = await eboekhoudenProvider.openSession({ secret: 'token' });
    try {
        const { externalId } = await session.postBooking(
            booking(txnId),
            firstAttempt(),
        );
        return externalId;
    } finally {
        await session.close();
    }
}

function serve(): EBoekhoudenPostingServer {
    const server = new EBoekhoudenPostingServer();
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
        await Promise.resolve();
        return server.respond(input, init);
    });
    return server;
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe('eBoekhouden posting', () => {
    it.each(['12', LONG_REFERENCE])(
        'finds booking %s again after a lost answer instead of booking it twice',
        async (txnId) => {
            const server = serve();
            server.isAnswerLost = true;
            await expect(post(txnId)).rejects.toThrow('Request timed out');
            server.isAnswerLost = false;

            expect(await post(txnId)).toBe('1');
            expect(server.mutations).toHaveLength(1);
        },
    );

    it('does not mistake a longer transaction id for the same booking', async () => {
        const server = serve();
        await post('123');

        expect(await post('12')).toBe('2');
        expect(server.mutations).toHaveLength(2);
    });

    it('posts nothing when two mutations carry the transaction id', async () => {
        const server = serve();
        const description = 'Topstep | 12 | Bank | ';
        server.mutations.push(
            { date: '2026-02-01', description, id: 1 },
            { date: '2026-02-01', description, id: 2 },
        );

        await expect(post('12')).rejects.toThrow('2 entries');
        expect(server.mutations).toHaveLength(2);
    });

    it('posts nothing when the lookup fails', async () => {
        const server = serve();
        server.isLookupBroken = true;

        await expect(post('12')).rejects.toThrow(
            'could not be checked whether',
        );
        expect(server.mutations).toEqual([]);
    });

    it('finds a mutation that was moved to another date', async () => {
        const server = serve();
        server.mutations.push({
            date: '2025-11-20',
            description: 'Topstep | 12 | Bank | ',
            id: 1,
        });

        expect(await post('12')).toBe('1');
        expect(server.mutations).toHaveLength(1);
    });

    it.each([
        'card-1483250239 | Topstep | 1020 Wise Business EUR',
        'card-1483250239 | Spaces workspace | 1020 Wise Bus',
        'card-1483250239 | Topstep | Bank | ',
    ])(
        'still finds a booking that was posted earlier as "%s"',
        async (description) => {
            const server = serve();
            server.mutations.push({ date: '2026-02-01', description, id: 1 });

            expect(await post('card-1483250239')).toBe('1');
            expect(server.mutations).toHaveLength(1);
        },
    );

    it('posts nothing when the search returns more than it should', async () => {
        const server = serve();
        server.isFilterIgnored = true;
        for (let id = 1; id <= 60; id += 1) {
            server.mutations.push({ date: '2025-01-01', description: '-', id });
        }

        await expect(post('12')).rejects.toThrow(
            'could not be checked whether',
        );
        expect(server.mutations).toHaveLength(60);
        expect(server.details).toBe(0);
    });
});
