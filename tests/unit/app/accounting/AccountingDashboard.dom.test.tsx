import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ConversionResult } from '~/lib/accounting/core/types';

import { AccountingDashboard } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingDashboard';
import { isoDateSchema } from '~/lib/accounting/core/date';
import { formatDisplayDate } from '~/lib/format';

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
    latestDate: { data: undefined as string | undefined, isPending: true },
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
                    updateBooking: {
                        mutation: () => ({ mutateAsync: vi.fn() }),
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
            root.render(<AccountingDashboard />);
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
