import {
    QueryClient,
    QueryClientProvider,
    useQuery,
} from '@tanstack/react-query';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PendingPage } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { createQueryClient } from '~/trpc/query-client';

interface Row {
    readonly name: string;
}

const COLUMNS: DataTableColumn<Row>[] = [
    { accessorKey: 'name', header: 'Ledger', meta: { isRowHeader: true } },
];

describe('a page whose data is held back', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        container.remove();
        vi.unstubAllGlobals();
    });

    it('reads what is known, asks for nothing and leaves the shared cache alone', () => {
        const shared = new QueryClient();
        shared.setQueryData(['user'], 'Sadra');
        const read = vi.fn(() => Promise.resolve('loaded'));
        function Screen() {
            const user = useQuery({ queryFn: read, queryKey: ['user'] });
            const list = useQuery({ queryFn: read, queryKey: ['list'] });
            return (
                <p>
                    {user.data}, {list.isPending ? 'waiting' : 'ready'}
                </p>
            );
        }
        act(() => {
            root.render(
                <QueryClientProvider client={shared}>
                    <PendingPage>
                        <Screen />
                    </PendingPage>
                </QueryClientProvider>,
            );
        });
        expect(container.textContent).toContain('Sadra, waiting');
        expect(read).not.toHaveBeenCalled();
        expect(
            shared.getQueryCache().find({ queryKey: ['list'] }),
        ).toBeUndefined();
    });

    it('unpacks what the site already knows, dates included', () => {
        const shared = createQueryClient();
        const paidAt = new Date(2026, 11, 24);
        shared.setQueryData(['payouts'], [{ paidAt }]);
        function Screen() {
            const { data } = useQuery<readonly { paidAt: Date }[]>({
                queryFn: () => Promise.reject(new Error('not asked')),
                queryKey: ['payouts'],
            });
            return <p>{data?.map((row) => row.paidAt.getFullYear())}</p>;
        }
        act(() => {
            root.render(
                <QueryClientProvider client={shared}>
                    <PendingPage>
                        <Screen />
                    </PendingPage>
                </QueryClientProvider>,
            );
        });
        expect(container.textContent).toContain('2026');
    });

    it('waits once when one pending page stands inside another', () => {
        act(() => {
            root.render(
                <QueryClientProvider client={createQueryClient()}>
                    <PendingPage>
                        <PendingPage>
                            <p>Rounds</p>
                        </PendingPage>
                    </PendingPage>
                </QueryClientProvider>,
            );
        });
        expect(
            container.querySelectorAll('[data-slot="pending-page"]'),
        ).toHaveLength(1);
        expect(container.textContent).toContain('Rounds');
    });

    it('keeps the headings and labels and holds back only the values', () => {
        act(() => {
            root.render(
                <QueryClientProvider client={new QueryClient()}>
                    <PendingPage>
                        <StatStrip
                            items={[{ id: 'total', label: 'Total', value: 0 }]}
                        />
                        <DataTable columns={COLUMNS} data={[]} />
                    </PendingPage>
                </QueryClientProvider>,
            );
        });
        expect(container.querySelector('dt')?.textContent).toBe('Total');
        expect(container.querySelector('dd')?.textContent).toBe('');
        expect(container.querySelector('thead')?.textContent).toBe('Ledger');
        expect(
            container.querySelectorAll(':scope tbody [data-slot="skeleton"]')
                .length,
        ).toBeGreaterThan(0);
        expect(container.querySelector('[data-slot="empty"]')).toBeNull();
    });
});
