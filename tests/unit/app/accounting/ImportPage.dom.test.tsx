import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ConversionResult } from '~/lib/accounting/core/types';

import { AccountingDashboard } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingDashboard';
import { createQueryClient } from '~/trpc/query-client';

import {
    dialogField,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    confirmRowAction,
} from '../../components/rowActionsMenu';
import { AnsweringTrpc } from './AnsweringTrpc';

interface BookingUpdate {
    readonly patch: object;
}

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock(
    '~/app/[locale]/(dashboard)/profile/accounting/_components/ResultsCharts',
    () => ({
        ResultsCharts: ({ result }: { readonly result: ConversionResult }) => (
            <p data-testid="charts">
                {result.bookings
                    .map(({ counterpartName }) => counterpartName)
                    .join(', ')}
            </p>
        ),
    }),
);

const BOOKS = '00000000-0000-4000-8000-0000000000b1';
const LEDGER = { id: '1', label: 'Payouts' };
const BOOKING = {
    amountEur: 1000,
    bank: LEDGER,
    counterpartLedger: LEDGER,
    counterpartName: 'Topstep',
    date: '2026-10-08',
    direction: 'IN',
    notes: [],
    sourceCurrency: 'EUR',
    taxCode: 'GEEN',
    txnId: 'card-1',
};
const RUN = {
    bookingLocks: {},
    errorMessage: null,
    isInterrupted: false,
    outcomes: {},
    postedEarlier: {},
    status: 'planned',
    summary: null,
    updatedAt: new Date('2026-10-09T09:30:00Z'),
};
const EVENTS = [
    { kind: 'run', runId: 'run-1' },
    {
        kind: 'preview',
        result: {
            bookings: [BOOKING],
            matches: [],
            missingBankCurrencies: [],
            skippedCurrency: 0,
            skippedNoBank: 0,
            unknowns: [],
        },
    },
    { kind: 'done' },
];

async function renameBooking(): Promise<void> {
    chooseRowAction('Topstep, 8 Oct 2026', 'Edit');
    typeInto(dialogField('Counterpart'), 'Tradeify');
    await submitDialog('Save', () => Promise.resolve());
}

async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 20));
    });
}

async function settledWhen(check: () => void): Promise<void> {
    await vi.waitFor(
        async () => {
            await settle();
            check();
        },
        { timeout: 4000 },
    );
}

describe('the bookings on the import page', () => {
    let asked: string[];
    let container: HTMLDivElement;
    let root: Root;
    let newest: string;
    let runFields: object;
    let stored: object;
    let updateBooking: (input: BookingUpdate) => Promise<unknown>;

    const answer = (path: string, input: unknown) => {
        asked.push(path);
        switch (path) {
            case 'accounting.credentials.list': {
                return [
                    {
                        id: BOOKS,
                        isActive: true,
                        kind: 'eboekhouden',
                        label: 'Main',
                    },
                    { id: 'c1', isActive: true, kind: 'wise', label: 'Wise' },
                ];
            }
            case 'accounting.mutations.latestDate': {
                return newest;
            }
            case 'accounting.runs.get': {
                return { ...RUN, bookings: [stored], ...runFields };
            }
            case 'accounting.runs.list': {
                return { items: [], totalCount: 0 };
            }
            case 'accounting.runs.unread': {
                return [
                    {
                        failedSources: 0,
                        skippedNoBank: 2,
                        startDate: '2026-09-01',
                        unknownNames: 0,
                    },
                ];
            }
            case 'accounting.runs.updateBooking': {
                return updateBooking(input as BookingUpdate);
            }
            default: {
                return [];
            }
        }
    };

    function button(label: string): HTMLButtonElement {
        const found = [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent.trim() === label,
        );
        if (found === undefined) throw new Error(`no ${label} button`);
        return found;
    }

    async function read(): Promise<void> {
        act(() => button('Read transactions').click());
        await settledWhen(() =>
            expect(button('Post to Main').disabled).toBe(false),
        );
    }

    beforeEach(async () => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('fetch', () =>
            Promise.resolve(
                new Response(
                    EVENTS.map(
                        (event) => `data: ${JSON.stringify(event)}\n\n`,
                    ).join(''),
                ),
            ),
        );
        asked = [];
        newest = '2026-10-06';
        runFields = {};
        stored = BOOKING;
        updateBooking = ({ patch }) => {
            stored = { ...stored, ...patch };
            return Promise.resolve({ ok: true });
        };
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() =>
            root.render(
                <AnsweringTrpc answer={answer} client={createQueryClient()}>
                    <AccountingDashboard />
                </AnsweringTrpc>,
            ),
        );
        await settledWhen(() => {
            expect(button('Read transactions').disabled).toBe(false);
            expect(button('Start from 1 Sep 2026')).toBeDefined();
        });
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('follow an edit in the totals per counterpart and in the charts', async () => {
        await read();
        await renameBooking();
        await settle();
        act(() => {
            [...container.querySelectorAll('[role="tab"]')]
                .find(({ textContent }) => textContent === 'Per counterpart')
                ?.dispatchEvent(
                    new MouseEvent('mousedown', { bubbles: true, button: 0 }),
                );
        });
        const table = container.querySelector(
            ':scope [role="tabpanel"][data-state="active"] tbody',
        );
        expect(table?.textContent).toContain('Tradeify');
        expect(table?.textContent).not.toContain('Topstep');
        expect(
            container.querySelector('[data-testid="charts"]')?.textContent,
        ).toBe('Tradeify');
    });

    it('go back to what is stored after a failed edit, and wait with posting until then', async () => {
        const request = Promise.withResolvers<never>();
        updateBooking = () => request.promise;
        await read();
        expect(button('Post to Main').disabled).toBe(false);
        await renameBooking();
        expect(container.textContent).toContain('Tradeify');
        expect(button('Post to Main').disabled).toBe(true);

        stored = { ...BOOKING, counterpartName: 'Changed elsewhere' };
        request.reject(new Error('unavailable'));
        await settle();
        expect(container.textContent).toContain('Changed elsewhere');
        expect(container.textContent).not.toContain('Tradeify');
        expect(button('Post to Main').disabled).toBe(false);
    });

    it.each([
        ['the day after the newest entry', false],
        ['an earlier import', true],
    ])(
        'are asked about with the right warning from %s',
        async (_name, isEarlier) => {
            if (isEarlier) act(() => button('Start from 1 Sep 2026').click());
            await read();
            act(() => button('Post to Main').click());
            await settle();
            const question = document.querySelector('[role="alertdialog"]');
            expect(question?.textContent).toContain('Post 1 booking to Main?');
            expect(
                question?.textContent.includes(
                    'Entries made by hand can be booked twice.',
                ),
            ).toBe(isEarlier);
        },
    );

    it('read again which import left transactions out', async () => {
        asked = [];
        await read();
        expect(asked).toContain('accounting.runs.unread');
    });

    it('warn about an entry that was made by hand after the page was opened', async () => {
        newest = '2026-10-08';
        await read();
        act(() => button('Post to Main').click());
        await settle();
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Entries made by hand can be booked twice.');
    });

    it('say why posting failed when the connection broke and the import was read again', async () => {
        await read();
        vi.stubGlobal('fetch', () =>
            Promise.reject(new TypeError('network error')),
        );
        runFields = {
            errorMessage: 'The key was refused',
            status: 'failed',
            updatedAt: new Date('2026-10-09T09:40:00Z'),
        };
        act(() => button('Post to Main').click());
        await settle();
        confirmRowAction('Post to Main');
        await settledWhen(() =>
            expect(
                container.querySelector('[role="alert"]')?.textContent,
            ).toContain('The key was refused.'),
        );
        expect(container.textContent).not.toContain('connection was lost');
    });

    it('say when an earlier import posted them, and on which ledger', async () => {
        runFields = {
            postedEarlier: {
                'card-1': {
                    importedAt: new Date('2026-09-05T09:30:00Z'),
                    ledger: '4600 Software',
                },
            },
        };
        await read();
        expect(container.textContent).toContain('on 4600 Software.');
        expect(button('Post to Main').disabled).toBe(false);
    });
});
