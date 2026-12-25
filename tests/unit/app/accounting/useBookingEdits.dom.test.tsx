import { useQuery } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Booking } from '~/lib/accounting/core/types';

import { useBookingEdits } from '~/app/[locale]/(dashboard)/profile/accounting/_components/useBookingEdits';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { LedgerId, RunId } from '~/lib/accounting/core/ids';
import { createQueryClient } from '~/trpc/query-client';
import { useTRPC } from '~/trpc/react';

import { AnsweringTrpc } from './AnsweringTrpc';

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const RUN = RunId('run-1');

const ledger = (id: string) => ({ id: LedgerId(id), label: id });

const BOOKING: Booking = {
    amountEur: 12,
    bank: ledger('1'),
    counterpartLedger: ledger('4500'),
    counterpartName: 'Topstep',
    date: isoDateSchema.parse('2026-10-01'),
    direction: 'OUT',
    notes: [],
    sourceCurrency: currencyCodeSchema.parse('EUR'),
    taxCode: 'GEEN',
    txnId: 'card-1',
};

const PREVIEWED = [BOOKING];

const hook: { current: null | ReturnType<typeof useBookingEdits> } = {
    current: null,
};

function current(): ReturnType<typeof useBookingEdits> {
    if (hook.current === null) throw new Error('hook not mounted');
    return hook.current;
}

function Probe() {
    const api = useTRPC();
    const run = useQuery(api.accounting.runs.get.queryOptions({ id: RUN }));
    hook.current = useBookingEdits(run.data?.bookings ?? PREVIEWED, RUN);
    return null;
}

async function wait(milliseconds: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, milliseconds));
}

describe('two quick edits of one booking', () => {
    let root: Root;
    let stored: Booking;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        stored = BOOKING;
        root = createRoot(document.createElement('div'));
    });

    afterEach(() => {
        act(() => root.unmount());
        hook.current = null;
        vi.unstubAllGlobals();
    });

    async function editTwice(
        requests: readonly { isRefused: boolean; ms: number }[],
        readMs = 0,
    ): Promise<string[]> {
        const waiting = [...requests];
        const answer = async (path: string, input: unknown) => {
            if (path === 'accounting.runs.get') {
                const { ...read } = stored;
                await wait(readMs);
                return { bookings: [read] };
            }
            const request = waiting.shift();
            await wait(request?.ms ?? 0);
            if (request?.isRefused) throw new Error('unavailable');
            const { patch } = input as { patch: Partial<Booking> };
            stored = { ...stored, ...patch };
            return { ok: true };
        };
        act(() =>
            root.render(
                <AnsweringTrpc answer={answer} client={createQueryClient()}>
                    <Probe />
                </AnsweringTrpc>,
            ),
        );
        for (const id of ['4600', '4700']) {
            act(() =>
                current().editBooking('card-1', {
                    counterpartLedger: ledger(id),
                }),
            );
        }
        await act(() => wait(1));
        expect(current().isSaving).toBe(true);
        expect(current().bookings[0]?.counterpartLedger.id).toBe('4700');
        await vi.waitFor(async () => {
            await act(() => wait(10));
            expect(current().isSaving).toBe(false);
        });
        return [
            current().bookings[0]?.counterpartLedger.id ?? '',
            stored.counterpartLedger.id,
        ];
    }

    it.each([
        ['the first is slower', false, false, '4700'],
        ['the first fails', true, false, '4700'],
        ['the second fails', false, true, '4600'],
        ['both fail', true, true, '4500'],
    ])(
        'end with the stored ledger on the screen when %s',
        async (_name, isFirstRefused, isSecondRefused, ledgerId) => {
            expect(
                await editTwice([
                    { isRefused: isFirstRefused, ms: 40 },
                    { isRefused: isSecondRefused, ms: 5 },
                ]),
            ).toEqual([ledgerId, ledgerId]);
        },
    );

    it('are not overwritten by an import that was read before them', async () => {
        expect(
            await editTwice(
                [
                    { isRefused: false, ms: 1 },
                    { isRefused: false, ms: 1 },
                ],
                30,
            ),
        ).toEqual(['4700', '4700']);
    });
});
