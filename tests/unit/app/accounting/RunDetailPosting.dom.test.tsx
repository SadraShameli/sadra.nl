import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { createTRPCClient, routerType } from '@trpc/client';
import { createTRPCOptionsProxy } from '@trpc/tanstack-react-query';
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AppRouter } from '~/server/api/root';

import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { CredentialId, LedgerId, RunId } from '~/lib/accounting/core/ids';
import { formatDisplayDateTime } from '~/lib/format';
import { createQueryClient } from '~/trpc/query-client';

import {
    dialogControl,
    dialogField,
    submitDialog,
    typeInto,
} from '../../components/formDialog';
import {
    chooseRowAction,
    confirmButton,
    confirmRowAction,
} from '../../components/rowActionsMenu';
import { AnsweringTrpc } from './AnsweringTrpc';

interface BookingUpdate {
    readonly patch: Partial<Run['bookings'][number]>;
    readonly txnId: string;
}

type Run = NonNullable<ComponentProps<typeof RunDetail>['initial']>;

const toast = vi.hoisted(() => ({
    error: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
}));

vi.mock('sonner', () => ({ toast }));

const LEDGER = { id: LedgerId('99'), label: 'Software' };

const FIRST: Run['bookings'][number] = {
    amountEur: 12,
    bank: LEDGER,
    counterpartLedger: LEDGER,
    counterpartName: 'Topstep',
    date: isoDateSchema.parse('2026-10-01'),
    direction: 'OUT',
    notes: [],
    sourceCurrency: currencyCodeSchema.parse('EUR'),
    taxCode: 'GEEN',
    txnId: 'card-1',
};

const SECOND = { ...FIRST, counterpartName: 'Apex', txnId: 'card-2' };

const PLANNED: Run = {
    accountingCredentialId: CredentialId('books'),
    apiCredentialIds: [],
    bookingLocks: {},
    bookings: [FIRST, SECOND],
    createdAt: new Date('2026-10-01T09:30:00Z'),
    errorMessage: null,
    id: RunId('run-1'),
    isInterrupted: false,
    outcomes: {},
    postedEarlier: {},
    startDate: '2026-09-01',
    status: 'planned',
    summary: null,
    updatedAt: new Date('2026-10-01T09:30:00Z'),
    userId: 'user-1' as Run['userId'],
};

function chooseOption(field: string, option: string): void {
    const press = (element: Element | undefined) => {
        if (element === undefined) throw new Error(`no ${option} option`);
        act(() => {
            element.dispatchEvent(
                new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
            );
        });
    };
    press(dialogControl(field));
    press(
        [...document.querySelectorAll('[role="option"]')].find(
            ({ textContent }) => textContent === option,
        ),
    );
}

function eventText(event: object): string {
    return `data: ${JSON.stringify(event)}\n\n`;
}

const STARTED = eventText({ kind: 'stage', stage: 'post', status: 'started' });

function droppedConnection(): Response {
    return new Response(
        new ReadableStream({
            pull(controller) {
                controller.error(new TypeError('network error'));
            },
            start(controller) {
                controller.enqueue(new TextEncoder().encode(STARTED));
            },
        }),
    );
}

async function renameTopstep(): Promise<void> {
    chooseRowAction('Topstep, 1 Oct 2026', 'Edit');
    typeInto(dialogField('Counterpart'), 'Tradeify');
    await submitDialog('Save', () => Promise.resolve());
}

function sentByServer(run: Run) {
    const queryClient = createQueryClient();
    const api = createTRPCOptionsProxy<AppRouter>({
        client: createTRPCClient({
            links: [],
            router: routerType<AppRouter>(),
        }),
        queryClient,
    });
    queryClient.setQueryData(
        api.accounting.runs.get.queryKey({ id: run.id }),
        run,
    );
    return dehydrate(queryClient);
}

async function settle(): Promise<void> {
    await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 40));
    });
}

describe('posting from the run page', () => {
    let client = createQueryClient();
    let container: HTMLDivElement;
    let root: Root;
    let saved: Run;
    let updateBooking: (input: BookingUpdate) => Promise<unknown>;
    let newest: null | string;
    let readNewest: () => Promise<null | string>;
    let readRun: () => Promise<Run>;

    const answer = (path: string, input: unknown) => {
        switch (path) {
            case 'accounting.credentials.list': {
                return [
                    {
                        id: 'books',
                        isActive: true,
                        kind: 'eboekhouden',
                        label: 'Main',
                    },
                ];
            }
            case 'accounting.mutations.latestDate': {
                return readNewest();
            }
            case 'accounting.runs.get': {
                return readRun();
            }
            case 'accounting.runs.updateBooking': {
                return updateBooking(input as BookingUpdate);
            }
            default: {
                return [];
            }
        }
    };

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        client = createQueryClient();
        saved = PLANNED;
        newest = null;
        readNewest = () => Promise.resolve(newest);
        readRun = () => Promise.resolve(saved);
        updateBooking = store;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
        vi.clearAllMocks();
    });

    function store({ patch, txnId }: BookingUpdate): Promise<unknown> {
        saved = {
            ...saved,
            bookings: saved.bookings.map((booking) =>
                booking.txnId === txnId ? { ...booking, ...patch } : booking,
            ),
        };
        return Promise.resolve({ ok: true });
    }

    async function open(run: Run, sent = sentByServer(run)): Promise<void> {
        act(() => {
            root.render(
                <AnsweringTrpc answer={answer} client={client}>
                    <HydrationBoundary state={sent}>
                        <RunDetail initial={run} />
                    </HydrationBoundary>
                </AnsweringTrpc>,
            );
        });
        await settle();
    }

    async function leave(): Promise<void> {
        act(() => {
            root.unmount();
        });
        await settle();
        root = createRoot(container);
    }

    async function post(
        respond: () => Promise<Response> | Response,
    ): Promise<void> {
        vi.stubGlobal('fetch', respond);
        const button = [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent === 'Post to Main',
        );
        act(() => {
            button?.click();
        });
        await settle();
        confirmRowAction('Post to Main');
        await settle();
    }

    function rowOf(counterpart: string): string {
        return (
            [...container.querySelectorAll(':scope tbody tr')].find(
                ({ textContent }) => textContent.includes(counterpart),
            )?.textContent ?? ''
        );
    }

    it.each([
        ['drops', () => droppedConnection()],
        ['ends too early', () => new Response(STARTED)],
        [
            'ends with an error of the server',
            () =>
                new Response(
                    `${STARTED}event: error\n${eventText({ message: 'x' })}`,
                ),
        ],
        ['cannot be made', () => Promise.reject(new TypeError('no network'))],
        ['is cut by a gateway', () => new Response(null, { status: 504 })],
    ])(
        'never says that a booking is not posted when the connection %s',
        async (_name, response) => {
            await open(PLANNED);
            await post(response);

            expect(rowOf('Topstep')).toContain('Not confirmed');
            expect(rowOf('Apex')).toContain('Not confirmed');
            expect(container.textContent).toContain(
                '0 posted, 2 not confirmed yet.',
            );
            expect(container.textContent).not.toMatch(
                /not posted yet|Not posted/u,
            );
        },
    );

    it('says so when the stream just ends', async () => {
        await open(PLANNED);
        await post(() => new Response(STARTED));

        expect(container.querySelector('[role="alert"]')?.textContent).toBe(
            'The connection was lost, so some bookings may already be posted. Check your internet and reload this page before you post again.',
        );
    });

    it('reads after a lost connection what the server posted meanwhile', async () => {
        await open(PLANNED);
        saved = {
            ...PLANNED,
            outcomes: { 'card-1': { status: 'posted' } },
            status: 'posting',
            updatedAt: new Date('2026-10-01T09:40:00Z'),
        };
        await post(droppedConnection);

        expect(rowOf('Topstep')).toContain('Posted');
        expect(rowOf('Apex')).toContain('Not confirmed');
        expect(container.textContent).toContain(
            '1 posted, 1 not confirmed yet.',
        );
    });

    it('does not keep an old refusal when a new attempt was cut off', async () => {
        saved = {
            ...PLANNED,
            outcomes: {
                'card-1': { error: 'The ledger is blocked.', status: 'failed' },
            },
            status: 'failed',
        };
        await open(saved);
        expect(rowOf('Topstep')).toContain('Failed');
        await post(droppedConnection);

        expect(rowOf('Topstep')).toContain('Not confirmed');
        expect(container.textContent).not.toContain('The ledger is blocked.');
    });

    it('asks to continue, not to post again, after a lost connection', async () => {
        await open(PLANNED);
        await post(droppedConnection);
        act(() => {
            [...container.querySelectorAll('button')]
                .find(({ textContent }) => textContent === 'Continue posting')
                ?.click();
        });

        expect(confirmButton('Continue')).toBeDefined();
    });

    it('keeps the bookings on not posted when the request was refused', async () => {
        await open(PLANNED);
        await post(() => Response.json({ error: 'x' }, { status: 429 }));

        expect(container.textContent).toContain(
            'You did this too many times in the past hour. Try again in an hour.',
        );
        expect(rowOf('Topstep')).toContain('Not posted');
        expect(container.textContent).toContain(
            'The 2 bookings are not posted yet.',
        );
    });

    it('keeps a booking that may be posted apart from a failed one', async () => {
        await open(PLANNED);
        await post(
            () =>
                new Response(
                    [
                        {
                            error: 'It may be there.',
                            kind: 'failed',
                            mayBePosted: true,
                            txnId: 'card-1',
                        },
                        { externalId: '7', kind: 'posted', txnId: 'card-2' },
                        { kind: 'done' },
                    ]
                        .map((event) => eventText(event))
                        .join(''),
                ),
        );

        expect(rowOf('Topstep')).toContain('Not confirmed');
        expect(container.textContent).toContain('It may be there.');
        expect(container.textContent).toContain(
            '1 posted, 1 not confirmed yet.',
        );
        expect(container.textContent).not.toMatch(/failed/iu);
        expect(toast.warning).toHaveBeenCalledExactlyOnceWith(
            'Posted 1, 1 not confirmed. The reason is below each booking.',
        );
    });

    it('shows a saved edit when the same import is opened again', async () => {
        const sent = sentByServer(PLANNED);
        await open(PLANNED, sent);
        chooseRowAction('Topstep, 1 Oct 2026', 'Edit');
        typeInto(dialogField('Counterpart'), 'Tradeify');
        await submitDialog('Save', () => Promise.resolve());
        await settle();
        await leave();
        await open(PLANNED, sent);

        expect(container.textContent).toContain('Tradeify');
        expect(container.textContent).not.toContain('Topstep');
    });

    it('is no refund any more once its direction is out', async () => {
        const inputs: unknown[] = [];
        updateBooking = (input) => {
            inputs.push(input);
            return Promise.resolve({ ok: true });
        };
        await open({
            ...PLANNED,
            bookings: [{ ...FIRST, direction: 'IN', isRefund: true }],
        });
        chooseRowAction('Topstep, 1 Oct 2026', 'Edit');
        chooseOption('Direction', 'Out');
        await submitDialog('Save', () => Promise.resolve());

        expect(inputs).toEqual([
            expect.objectContaining({
                patch: expect.objectContaining({
                    direction: 'OUT',
                    isRefund: false,
                }) as object,
            }),
        ]);
    });

    it('does not keep a refused edit for the next time', async () => {
        const sent = sentByServer(PLANNED);
        updateBooking = () => Promise.reject(new Error('Already posted.'));
        await open(PLANNED, sent);
        chooseRowAction('Topstep, 1 Oct 2026', 'Edit');
        typeInto(dialogField('Counterpart'), 'Tradeify');
        await submitDialog('Save', () => Promise.resolve());
        await settle();
        await leave();
        await open(PLANNED, sent);

        expect(container.textContent).toContain('Topstep');
        expect(container.textContent).not.toContain('Tradeify');
    });

    it('believes the server over an older copy when the page is opened again', async () => {
        await open(PLANNED);
        await leave();
        await open({
            ...PLANNED,
            status: 'posting',
            updatedAt: new Date('2026-10-01T09:40:00Z'),
        });

        expect(container.textContent).toContain('Posting now: 0 of 2.');
        expect(container.textContent).not.toContain('not posted yet');
    });

    function postButton(): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent === 'Post to Main',
        );
    }

    it('shows an edit at once, posts nothing meanwhile, and takes a refused one back', async () => {
        const answer = Promise.withResolvers<never>();
        updateBooking = () => answer.promise;
        await open(PLANNED);
        expect(postButton()?.disabled).toBe(false);
        await renameTopstep();
        expect(container.textContent).toContain('Tradeify');
        expect(postButton()?.disabled).toBe(true);

        answer.reject(new Error('This booking is already posted.'));
        await settle();
        expect(container.textContent).toContain('Topstep');
        expect(container.textContent).not.toContain('Tradeify');
        expect(toast.error).toHaveBeenCalledWith(
            'This booking is already posted.',
        );
        expect(postButton()?.disabled).toBe(false);
    });

    it('posts nothing while it is unknown what was stored', async () => {
        updateBooking = () => Promise.reject(new Error('Timed out'));
        const { queries, ...options } = client.getDefaultOptions();
        client.setDefaultOptions({
            ...options,
            queries: { ...queries, retry: false },
        });
        await open(PLANNED);
        readRun = () => Promise.reject(new Error('Timed out'));
        await renameTopstep();
        await settle();
        expect(container.textContent).toContain(
            'Could not refresh what was already posted.',
        );
        expect(postButton()?.disabled).toBe(true);

        readRun = () => Promise.resolve(saved);
        act(() => {
            [...container.querySelectorAll('button')]
                .find(({ textContent }) => textContent === 'Try again')
                ?.click();
        });
        await settle();
        expect(postButton()?.disabled).toBe(false);
    });

    it('believes the stored outcomes once the import was read again after the break', async () => {
        await open(PLANNED);
        saved = {
            ...PLANNED,
            outcomes: {
                'card-1': { status: 'posted' },
                'card-2': { error: 'The ledger is blocked.', status: 'failed' },
            },
            status: 'partial',
            updatedAt: new Date('2026-10-01T09:40:00Z'),
        };
        await post(droppedConnection);

        expect(rowOf('Apex')).toContain('Failed');
        expect(container.textContent).toContain('The ledger is blocked.');
        expect(container.textContent).toContain(
            '1 posted, 1 left to post (1 failed).',
        );
        expect(container.textContent).not.toMatch(
            /Not confirmed|connection was lost/u,
        );
        expect(postButton()).toBeDefined();
    });

    it.each([
        ['on the newest entry', '2026-09-01', true],
        ['before the newest entry', '2026-12-01', true],
        ['after the newest entry', '2026-08-31', false],
        ['in empty books', null, false],
    ])(
        'warns before posting about double entries when the import starts %s',
        async (_name, latest, isWarned) => {
            newest = latest;
            await open(PLANNED);
            await settle();
            act(() => postButton()?.click());
            await settle();
            const question =
                document.querySelector('[role="alertdialog"]')?.textContent ??
                '';
            expect(question).toContain('Post 2 bookings to Main?');
            expect(
                question.includes(
                    'Bookings posted from here are recognized as long as their reference and description were not changed. Entries made by hand can be booked twice.',
                ),
            ).toBe(isWarned);
        },
    );

    it('reads the newest entry again right before the question, and waits for it', async () => {
        newest = '2026-08-31';
        await open(PLANNED);
        await settle();
        const reading = Promise.withResolvers<string>();
        readNewest = () => reading.promise;
        act(() => postButton()?.click());
        await settle();
        expect(confirmButton('Post to Main').disabled).toBe(true);

        reading.resolve('2026-10-08');
        await settle();
        expect(confirmButton('Post to Main').disabled).toBe(false);
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Entries made by hand can be booked twice.');
    });

    it('warns when the newest entry cannot be read again', async () => {
        newest = '2026-08-31';
        await open(PLANNED);
        await settle();
        readNewest = () => Promise.reject(new Error('Timed out'));
        act(() => postButton()?.click());
        await settle();
        expect(confirmButton('Post to Main').disabled).toBe(false);
        expect(
            document.querySelector('[role="alertdialog"]')?.textContent,
        ).toContain('Entries made by hand can be booked twice.');
    });

    it('reads the newest entry each time the page is opened', async () => {
        const read = vi.fn(() => Promise.resolve(newest));
        readNewest = read;
        await open(PLANNED);
        await settle();
        const before = read.mock.calls.length;
        await leave();
        await open(PLANNED);
        await settle();
        expect(read.mock.calls.length).toBeGreaterThan(before);
    });

    it('says in the row that an earlier import posted the booking, and on which ledger', async () => {
        saved = {
            ...PLANNED,
            postedEarlier: {
                'card-1': {
                    importedAt: new Date('2026-09-05T09:30:00Z'),
                    ledger: '4600 Software',
                },
            },
        };
        await open(saved);
        expect(container.textContent).toContain(
            `Already posted by the import of ${formatDisplayDateTime(new Date('2026-09-05T09:30:00Z'))}, on 4600 Software.`,
        );
        expect(container.textContent.split('Already posted')).toHaveLength(2);
        expect(container.textContent).toContain(
            'The 2 bookings are not posted yet.',
        );
    });
});
