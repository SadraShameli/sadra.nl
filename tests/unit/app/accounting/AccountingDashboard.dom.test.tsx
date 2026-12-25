import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { addDays } from 'date-fns';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ConversionResult } from '~/lib/accounting/core/types';
import type { UnreadImport } from '~/lib/accounting/runs/unreadImport';

import { AccountingDashboard } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingDashboard';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { formatDisplayDate } from '~/lib/format';
import { localIsoDate } from '~/lib/localDate';

import { typeInto } from '../../components/formDialog';

const harness = vi.hoisted(() => ({
    credentials: {
        data: [
            {
                id: '00000000-0000-4000-8000-0000000000b1',
                isActive: true,
                kind: 'eboekhouden',
                label: 'Main',
            },
            {
                id: '00000000-0000-4000-8000-0000000000c1',
                isActive: true,
                kind: 'wise',
                label: 'Wise',
            },
        ],
        isPending: false,
    },
    lastImport: undefined as
        undefined | { hasUnreadTransactions: boolean; startDate: string },
    latestDate: { data: undefined as string | undefined, isPending: true },
    unread: [] as UnreadImport[],
}));

vi.mock('next/link', () => ({
    default: ({
        children,
        href,
        prefetch: _prefetch,
        ...rest
    }: {
        children: ReactNode;
        href: string;
        prefetch?: boolean;
    }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            accounting: {
                credentials: {
                    list: { query: () => harness.credentials },
                },
                ledgers: {
                    list: { query: () => ({ data: [], isError: false }) },
                },
                mutations: {
                    latestDate: { query: () => harness.latestDate },
                },
                rules: {
                    list: { query: () => ({ data: [], isError: false }) },
                },
                runs: {
                    get: { query: () => ({ data: undefined }) },
                    list: {
                        query: () => ({
                            data: { items: [], totalCount: 0 },
                            isError: false,
                        }),
                    },
                    unread: {
                        query: () => ({ data: harness.unread, isError: false }),
                    },
                    updateBooking: {
                        mutation: () => ({ mutate: vi.fn() }),
                    },
                },
                taxCodes: {
                    list: { query: () => ({ data: [], isError: false }) },
                },
            },
        },
    });
});

function runButton(container: HTMLElement): HTMLButtonElement {
    const button = [...container.querySelectorAll('button')].find((b) =>
        b.textContent.includes('Read transactions'),
    );
    if (button === undefined) throw new Error('no Read transactions button');
    return button;
}

describe('the new run start date', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.unread = [];
        harness.latestDate = { data: undefined, isPending: true };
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
    });

    function render() {
        act(() => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    <AccountingDashboard />
                </QueryClientProvider>,
            );
        });
    }

    it('shows a placeholder, not the first of January, until the latest booking is known', () => {
        render();
        const newYear = formatDisplayDate(
            new Date(new Date().getFullYear(), 0, 1),
        );
        expect(container.textContent).not.toContain(newYear);
        expect(
            container.querySelector(
                ':scope [aria-busy="true"] [data-slot="skeleton"]',
            ),
        ).not.toBeNull();
        expect(runButton(container).disabled).toBe(true);
    });

    it('starts the day after the latest booking once it is known', () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        render();
        expect(
            container.querySelector<HTMLInputElement>(
                ':scope [data-slot="iso-date-input"]',
            )?.value,
        ).toBe(formatDisplayDate(new Date(2026, 9, 7)));
        expect(runButton(container).disabled).toBe(false);
    });

    function proposedDate(): string | undefined {
        return container.querySelector<HTMLInputElement>(
            ':scope [data-slot="iso-date-input"]',
        )?.value;
    }

    it('says next to the date that older transactions are not read', () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        render();
        const note = container
            .querySelector(':scope [data-slot="iso-date-input"]')
            ?.getAttribute('aria-describedby');
        expect(
            container.querySelector(`#${CSS.escape(note ?? '')}`)?.textContent,
        ).toBe(
            'Older transactions are not read. Bookings posted from here are recognized as long as their reference and description were not changed. Entries made by hand can be booked twice.',
        );
    });

    it('says which import left transactions out and goes back only when asked', () => {
        harness.unread = [
            {
                failedSources: 1,
                skippedNoBank: 0,
                startDate: '2026-09-01',
                unknownNames: 3,
            },
            {
                failedSources: 0,
                skippedNoBank: 2,
                startDate: '2026-08-01',
                unknownNames: 0,
            },
        ];
        harness.latestDate = { data: '2026-10-06', isPending: false };
        render();
        expect(proposedDate()).toBe(formatDisplayDate(new Date(2026, 9, 7)));
        expect(container.textContent).toContain(
            'The import from 1 Sep 2026 left transactions out',
        );
        expect(container.textContent).toContain(
            '3 names had no booking rule and 1 source could not be read.',
        );
        expect(container.textContent).toContain('Start from 1 Aug 2026');
        act(() => {
            [...container.querySelectorAll('button')]
                .find(
                    ({ textContent }) =>
                        textContent === 'Start from 1 Sep 2026',
                )
                ?.click();
        });
        expect(proposedDate()).toBe(formatDisplayDate(new Date(2026, 8, 1)));
    });

    it('says nothing about earlier imports when they were complete', () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        render();
        expect(container.textContent).not.toContain('left transactions out');
    });

    it.each([
        ['today', 0],
        ['in the future', 9],
    ])(
        'proposes today, not a later day, when the latest entry is %s',
        (_name, days) => {
            const today = new Date();
            harness.latestDate = {
                data: localIsoDate(addDays(today, days)),
                isPending: false,
            };
            render();
            expect(proposedDate()).toBe(formatDisplayDate(today));
        },
    );

    it('says that a date is in the future instead of asking for a date', () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        const request = vi.fn();
        vi.stubGlobal('fetch', request);
        render();
        const field = container.querySelector<HTMLInputElement>(
            ':scope [data-slot="iso-date-input"]',
        );
        if (field === null) throw new Error('no start date');
        const inThreeDays = addDays(new Date(), 3);
        typeInto(field, localIsoDate(inThreeDays));
        act(() => {
            runButton(container).click();
        });
        expect(container.textContent).toContain(
            'This date is in the future. Choose today or an earlier day.',
        );
        expect(container.textContent).not.toContain('Enter a date like');
        expect(request).not.toHaveBeenCalled();
    });

    async function runWith(events: readonly object[]): Promise<void> {
        vi.stubGlobal('fetch', () =>
            Promise.resolve(
                new Response(
                    events
                        .map((event) => `data: ${JSON.stringify(event)}\n\n`)
                        .join(''),
                ),
            ),
        );
        await act(async () => {
            runButton(container).click();
            await new Promise((resolve) => setTimeout(resolve, 10));
        });
    }

    function logButton(): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find(
            ({ textContent }) => textContent === 'Log',
        );
    }

    it('reports a failed source also when the log was closed in an earlier import', async () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        render();
        await runWith([{ kind: 'done' }]);
        act(() => logButton()?.click());
        act(() => logButton()?.click());
        await runWith([
            {
                kind: 'log',
                level: 'error',
                message: 'The transactions of Wise could not be read.',
            },
            { kind: 'log', level: 'warn', message: 'No transactions found.' },
            { kind: 'log', level: 'info', message: 'Only in the log.' },
            { kind: 'done' },
        ]);
        expect(container.textContent).toContain(
            'The transactions of Wise could not be read.',
        );
        expect(container.textContent).toContain('No transactions found.');
        expect(container.textContent).not.toContain('Only in the log.');
    });

    it('does not keep a step busy after the import has stopped', async () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        render();
        await runWith([
            { kind: 'stage', stage: 'fetch-fx', status: 'started' },
            {
                kind: 'log',
                level: 'error',
                message: 'The exchange rates could not be loaded.',
            },
            { kind: 'done' },
        ]);
        expect(
            container.querySelector(
                ':scope [data-slot="stepper-indicator"] [role="status"]',
            ),
        ).toBeNull();
        expect(container.textContent).toContain(
            'The exchange rates could not be loaded.',
        );
    });

    it('asks for a source instead of a grey button', () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        const request = vi.fn();
        vi.stubGlobal('fetch', request);
        render();
        act(() => {
            container
                .querySelector<HTMLElement>(':scope [role="switch"]')
                ?.click();
        });
        act(() => {
            runButton(container).click();
        });
        expect(container.textContent).toContain('Choose at least one source.');
        expect(request).not.toHaveBeenCalled();
    });

    it('shows the progress only once a run starts, and the unknown names of a run without bookings', async () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        const result: ConversionResult = {
            bookings: [],
            matches: [],
            missingBankCurrencies: [],
            skippedCurrency: 0,
            skippedNoBank: 0,
            unknowns: [
                {
                    count: 1,
                    direction: 'OUT',
                    firstSeen: isoDateSchema.parse('2026-10-08'),
                    lastSeen: isoDateSchema.parse('2026-10-08'),
                    rawName: 'UNKNOWN SHOP',
                },
            ],
        };
        vi.stubGlobal('fetch', () =>
            Promise.resolve(
                new Response(
                    `event: preview\ndata: ${JSON.stringify({ kind: 'preview', result })}\n\n`,
                ),
            ),
        );
        render();
        expect(container.textContent).not.toContain('Progress');
        act(() => {
            runButton(container).click();
        });
        await vi.waitFor(async () => {
            await act(() => Promise.resolve());
            expect(container.textContent).toContain(
                '1 name has no booking rule yet',
            );
        });
        expect(container.textContent).toContain('Progress');
        act(() => {
            [...container.querySelectorAll('button')]
                .find((button) => button.textContent === 'Show names')
                ?.click();
        });
        expect(
            container.querySelector(':scope tbody th[scope="row"]')
                ?.textContent,
        ).toBe('UNKNOWN SHOP');
    });

    it('can stop an import that is being read', async () => {
        harness.latestDate = { data: '2026-10-06', isPending: false };
        const signals: (AbortSignal | null | undefined)[] = [];
        vi.stubGlobal('fetch', (_url: string, init?: RequestInit) => {
            signals.push(init?.signal);
            return new Promise<never>(() => undefined);
        });
        render();
        await act(async () => {
            runButton(container).click();
            await Promise.resolve();
        });
        expect(runButton(container).disabled).toBe(true);
        act(() => {
            [...container.querySelectorAll('button')]
                .find((button) => button.textContent.trim() === 'Abort')
                ?.click();
        });
        expect(signals.map((signal) => signal?.aborted)).toEqual([true]);
    });
});
