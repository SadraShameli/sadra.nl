import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { AccountingVisualizations } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingVisualizations';
import { MutationKind } from '~/lib/accounting/core/MutationKind';
import { CredentialKind } from '~/lib/accounting/credentials/registry';
import { MutationHistoryCoverage } from '~/lib/accounting/providers/provider';

const MAIN = {
    id: '00000000-0000-4000-8000-000000000001',
    isActive: true,
    kind: CredentialKind.EBoekhouden,
    label: 'Main',
};

const WISE_PERSONAL = {
    ...MAIN,
    id: '00000000-0000-4000-8000-000000000002',
    isActive: false,
    label: 'Main - Wise Personal',
};

const historyRequested = vi.hoisted(() => vi.fn());
const harness = vi.hoisted((): { history: unknown } => ({
    history: { isPending: true },
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        abortableQueryTransport: {},
        procedures: {
            accounting: {
                credentials: {
                    list: {
                        query: () => ({
                            data: [WISE_PERSONAL, MAIN],
                            isPending: false,
                        }),
                    },
                },
                visualizations: {
                    history: {
                        query: ({ credentialId }: { credentialId: string }) => {
                            historyRequested(credentialId);
                            return harness.history;
                        },
                    },
                    ledgerMovements: {
                        query: () => ({ data: undefined, isPending: true }),
                    },
                },
            },
        },
    });
});

it('uses the active accounting connection without a profile picker', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    try {
        act(() => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    <AccountingVisualizations />
                </QueryClientProvider>,
            );
        });

        expect(historyRequested.mock.calls).toEqual([[MAIN.id]]);
        expect(container.textContent).not.toContain(MAIN.label);
        expect(
            [...container.querySelectorAll('[role="combobox"]')].map(
                (field) =>
                    field.getAttribute('aria-label') ?? field.textContent,
            ),
        ).toEqual([
            'Date range',
            'Group by',
            'Default',
            'Income ledgers',
            'Spending ledgers',
        ]);
    } finally {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    }
});

it.each([
    [
        'Returns',
        [
            'Income, spending and return',
            'Cumulative returns',
            'Income by ledger',
            'Spending by ledger',
        ],
    ],
    [
        'Ledgers',
        [
            'Profit and loss',
            'Income and spending',
            'Income',
            'Spending',
            'Profit and loss by ledger',
            'Cash and VAT',
            'Net liquid-account movement',
            'Cash accounts',
            'VAT ledger movements',
        ],
    ],
])(
    'keeps the real cards of the %s tab while its figures load',
    (tabName, headings) => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.history = {
            data: {
                activity: [
                    {
                        amount: 10,
                        count: 1,
                        date: '2026-01-15',
                        kind: MutationKind.MoneyReceived,
                        ledgerId: null,
                        missingAmount: 0,
                    },
                ],
                canReadLedgerMovements: true,
                coverage: MutationHistoryCoverage.AllMutations,
                ledgerNames: [],
            },
            error: null,
            isPending: false,
        };
        const container = document.createElement('div');
        document.body.append(container);
        const root = createRoot(container);
        try {
            act(() => {
                root.render(
                    <QueryClientProvider client={new QueryClient()}>
                        <AccountingVisualizations />
                    </QueryClientProvider>,
                );
            });
            act(() => {
                [...container.querySelectorAll('[role="tab"]')]
                    .find(({ textContent }) => textContent === tabName)
                    ?.dispatchEvent(
                        new MouseEvent('mousedown', {
                            bubbles: true,
                            button: 0,
                        }),
                    );
            });
            const panel = container.querySelector(
                ':scope [role="tabpanel"][data-state="active"]',
            );
            expect(
                [...(panel?.querySelectorAll('h2, h3') ?? [])].map(
                    ({ textContent }) => textContent,
                ),
            ).toEqual(headings);
            expect(panel?.textContent).not.toMatch(
                /Unavailable|unavailable|No activity|Choose ledgers|€/,
            );
        } finally {
            act(() => {
                root.unmount();
            });
            container.remove();
            vi.unstubAllGlobals();
        }
    },
);
