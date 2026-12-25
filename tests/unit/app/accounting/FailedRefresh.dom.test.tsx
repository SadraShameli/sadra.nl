import { act, type ComponentType } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LedgersBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/LedgersBrowser';
import { MutationsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/MutationsBrowser';
import { RunsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunsBrowser';
import { TransactionsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/TransactionsBrowser';
import { AccountingVisualizations } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingVisualizations';

const harness = vi.hoisted(() => {
    const state = { hasData: true };
    return {
        failed: (data: unknown) => ({
            query: () => ({
                data: state.hasData ? data : undefined,
                error: { message: 'The bookkeeping server is down' },
                isError: true,
                isPending: false,
                refetch: vi.fn(),
            }),
        }),
        state,
    };
});

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { failed } = harness;
    return trpcDoubleReact({
        abortableQueryTransport: {},
        procedures: {
            accounting: {
                credentials: {
                    list: {
                        query: () => ({
                            data: [
                                {
                                    id: 'books',
                                    isActive: true,
                                    kind: 'eboekhouden',
                                    label: 'Main',
                                },
                                {
                                    id: 'wise',
                                    isActive: true,
                                    kind: 'wise',
                                    label: 'Wise',
                                },
                            ],
                            isPending: false,
                        }),
                    },
                },
                ledgers: {
                    list: failed([
                        {
                            category: 'BAL',
                            code: '1100',
                            description: 'Wise EUR',
                            externalId: '46557223',
                            group: null,
                        },
                    ]),
                },
                mutations: {
                    count: { query: () => ({ data: 1 }) },
                    list: failed([
                        {
                            amount: 12,
                            date: '2026-10-07',
                            description: 'Hosting October',
                            externalId: '901',
                            ledgerId: '46557223',
                            paymentReference: null,
                            rows: [],
                            type: 'MoneySent',
                        },
                    ]),
                },
                runs: {
                    list: failed({
                        items: [
                            {
                                accountingCredentialId: null,
                                createdAt: new Date('2026-10-01T09:30:00Z'),
                                id: 'run-1',
                                startDate: '2026-09-01',
                                status: 'completed',
                                summary: {
                                    bookingsCount: 3,
                                    totalEur: 42,
                                    unknownsCount: 0,
                                },
                            },
                        ],
                        totalCount: 1,
                    }),
                },
                transactions: {
                    list: failed([
                        {
                            date: '2026-10-07',
                            direction: 'OUT',
                            match: null,
                            merchant: 'Anthropic',
                            sourceAmount: 1175,
                            sourceCurrency: 'USD',
                            sourceFee: 0,
                            sourceFeeCurrency: 'USD',
                            sourceId: 'wise',
                            txnId: 'card-1',
                        },
                    ]),
                },
                visualizations: {
                    history: failed({
                        activity: [
                            {
                                amount: 24,
                                count: 2,
                                date: '2026-10-07',
                                kind: 'Money sent',
                                ledgerId: '46557223',
                                missingAmount: 0,
                            },
                        ],
                        canReadLedgerMovements: false,
                        coverage: 'complete',
                        ledgerNames: [],
                    }),
                    ledgerMovements: {
                        query: () => ({
                            data: undefined,
                            error: null,
                            isError: false,
                            isPending: true,
                            refetch: vi.fn(),
                        }),
                    },
                },
            },
        },
    });
});

const VIEWS: readonly {
    readonly failure: string;
    readonly loaded: string;
    readonly stale: string;
    readonly View: ComponentType;
}[] = [
    {
        failure: 'Could not fetch ledgers',
        loaded: 'Wise EUR',
        stale: 'The ledger accounts could not be refreshed',
        View: LedgersBrowser,
    },
    {
        failure: 'Could not fetch mutations',
        loaded: '901',
        stale: 'The mutations could not be refreshed',
        View: MutationsBrowser,
    },
    {
        failure: 'Could not fetch imports',
        loaded: 'Since 1 Sep 2026',
        stale: 'The imports could not be refreshed',
        View: RunsBrowser,
    },
    {
        failure: 'Could not fetch transactions',
        loaded: 'Anthropic',
        stale: 'The transactions could not be refreshed',
        View: TransactionsBrowser,
    },
    {
        failure: 'Could not load the mutation history.',
        loaded: 'Bookings',
        stale: 'The accounting data could not be refreshed',
        View: AccountingVisualizations,
    },
];

describe('an accounting view whose request failed', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.state.hasData = true;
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

    it.each(VIEWS)('keeps what was loaded: $stale', (view) => {
        act(() => {
            root.render(<view.View />);
        });
        expect(container.textContent).toContain(view.loaded);
        expect(container.textContent).toContain(view.stale);
        expect(container.textContent).not.toContain(view.failure);
    });

    it.each(VIEWS)('says so when nothing was loaded: $failure', (view) => {
        harness.state.hasData = false;
        act(() => {
            root.render(<view.View />);
        });
        expect(container.textContent).toContain(view.failure);
        expect(container.textContent).not.toContain(view.stale);
    });
});
