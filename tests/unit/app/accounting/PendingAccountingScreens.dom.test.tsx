import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AccountingDashboard } from '~/app/[locale]/(dashboard)/profile/accounting/_components/AccountingDashboard';
import { ConnectionsManager } from '~/app/[locale]/(dashboard)/profile/accounting/_components/ConnectionsManager';
import { LedgersBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/LedgersBrowser';
import { MutationsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/MutationsBrowser';
import { RulesManager } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RulesManager';
import { RunDetail } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunDetail';
import { RunsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/RunsBrowser';
import { TransactionsBrowser } from '~/app/[locale]/(dashboard)/profile/accounting/_components/TransactionsBrowser';
import { PendingVisualizations } from '~/app/[locale]/(dashboard)/profile/accounting/visualizations/_components/AccountingVisualizations';
import { PendingPage } from '~/components/PendingPage';
import { TRPCReactProvider } from '~/trpc/react';

const SCREENS: readonly {
    readonly headings: readonly string[];
    readonly known: readonly string[];
    readonly name: string;
    readonly view: ReactNode;
}[] = [
    {
        headings: ['New import'],
        known: ['Start date', 'Sources', 'Read transactions'],
        name: 'import',
        view: <AccountingDashboard />,
    },
    {
        headings: ['Runs'],
        known: ['All statuses', 'All targets', 'Created', 'Unknowns'],
        name: 'runs',
        view: <RunsBrowser />,
    },
    {
        headings: ['Bookings'],
        known: ['transactions since', 'Unknown txns', 'All currencies'],
        name: 'run detail',
        view: <RunDetail initial={undefined} />,
    },
    {
        headings: ['Transactions'],
        known: ['Source: ', 'Accounting: ', 'All directions', 'Merchant'],
        name: 'transactions',
        view: <TransactionsBrowser />,
    },
    {
        headings: ['Mutations'],
        known: ['Accounting: ', 'All types', 'Amount'],
        name: 'mutations',
        view: <MutationsBrowser />,
    },
    {
        headings: ['Ledger accounts'],
        known: ['Accounting: ', 'All categories', 'Code'],
        name: 'ledgers',
        view: <LedgersBrowser />,
    },
    {
        headings: ['Bank accounts', 'Rules'],
        known: ['Add rule', 'All currencies', 'All VAT codes'],
        name: 'rules',
        view: <RulesManager />,
    },
    {
        headings: ['Accounting', 'Transaction sources'],
        known: ['Where bookings are posted.', 'Active'],
        name: 'connections',
        view: <ConnectionsManager />,
    },
    {
        headings: ['Recorded money movement', 'Net recorded movement'],
        known: ['Date range', 'Chart type', 'Returns', 'Recorded receipts'],
        name: 'visualizations',
        view: <PendingVisualizations />,
    },
];

const WRONG_WHILE_LOADING =
    /Not available|Unavailable|No (?:accounting|activity|payment|transaction)|€/;

describe('an accounting page while its data is held back', () => {
    const request = vi.fn();
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubGlobal('fetch', request);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.clearAllMocks();
    });

    it.each(SCREENS)(
        'is the real $name page with placeholders for its values',
        ({ headings, known, view }) => {
            act(() => {
                root.render(
                    <TRPCReactProvider>
                        <PendingPage>{view}</PendingPage>
                    </TRPCReactProvider>,
                );
            });
            const titles = [...container.querySelectorAll('h2')].map(
                ({ textContent }) => textContent,
            );
            expect(titles).toEqual(headings);
            for (const text of known)
                expect(container.textContent).toContain(text);
            expect(
                container.querySelectorAll('[data-slot="skeleton"]').length,
            ).toBeGreaterThan(0);
            expect(container.querySelector('[data-slot="empty"]')).toBeNull();
            expect(container.textContent).not.toMatch(WRONG_WHILE_LOADING);
            expect(request).not.toHaveBeenCalled();
        },
    );

    it('does not name a guessed period above the charts', () => {
        act(() => {
            root.render(
                <TRPCReactProvider>
                    <PendingPage>
                        <PendingVisualizations />
                    </PendingPage>
                </TRPCReactProvider>,
            );
        });
        expect(container.textContent).not.toMatch(/\d{4}|Month|Year/);
    });

    it.each(SCREENS)(
        'prerenders the $name page the same on every day',
        ({ view }) => {
            const htmlOn = (day: string) => {
                vi.useFakeTimers({ now: new Date(day), toFake: ['Date'] });
                return renderToString(
                    <TRPCReactProvider>
                        <PendingPage>{view}</PendingPage>
                    </TRPCReactProvider>,
                );
            };
            expect(htmlOn('2026-03-01T12:00:00Z')).toBe(
                htmlOn('2031-11-20T12:00:00Z'),
            );
        },
    );
});
