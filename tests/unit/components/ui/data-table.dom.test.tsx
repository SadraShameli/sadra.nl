import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    DataTable,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';

import { typeInto } from '../formDialog';

interface Payment {
    readonly amount: null | number;
    readonly id: string;
    readonly ledger: string;
}

const COLUMNS: DataTableColumn<Payment>[] = [
    { accessorKey: 'id', header: 'Payment', meta: { isRowHeader: true } },
    { accessorKey: 'amount', header: 'Amount' },
    { accessorKey: 'ledger', header: 'Ledger' },
    { accessorFn: (row) => row.id.length, header: 'Length', id: 'length' },
];

const PAYMENTS: Payment[] = Array.from({ length: 30 }, (_, index) => ({
    amount: index === 0 ? null : index * 100,
    id: `P-${String(index + 1)}`,
    ledger: index % 2 === 0 ? 'Software' : 'Payouts',
}));

describe('the shared table', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(data: Payment[], kind?: DataTableKind): void {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={data}
                    kind={kind}
                    rowId={(row) => row.id}
                />,
            );
        });
    }

    function button(label: string): HTMLButtonElement {
        const found = [
            ...container.querySelectorAll<HTMLButtonElement>(':scope button'),
        ].find(
            (entry) =>
                entry.getAttribute('aria-label') === label ||
                entry.textContent.trim() === label,
        );
        if (found === undefined) throw new Error(`No ${label} button`);
        return found;
    }

    function press(label: string): void {
        act(() => {
            button(label).click();
        });
    }

    function sortByAmount(): void {
        const header = [
            ...container.querySelectorAll<HTMLButtonElement>(
                ':scope thead button',
            ),
        ].find((entry) => entry.textContent === 'Amount');
        act(() => {
            header?.click();
        });
    }

    function shown(): string[] {
        return [
            ...container.querySelectorAll(':scope tbody th[scope="row"]'),
        ].map((cell) => cell.textContent);
    }

    function footer(): string {
        return (
            container.querySelector(
                ':scope [data-slot="data-table-pager"] span',
            )?.textContent ?? ''
        );
    }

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

    it('stays on its page when a row is edited, and starts over for another set of rows', () => {
        render(PAYMENTS);
        press('Page 2');
        expect(footer()).toBe('26-30 of 30');
        render(
            PAYMENTS.map((row) =>
                row.id === 'P-28' ? { ...row, ledger: 'Office' } : row,
            ),
        );
        expect(footer()).toBe('26-30 of 30');
        expect(container.textContent).toContain('Office');
        render(PAYMENTS.slice(0, 28));
        expect(footer()).toBe('1-25 of 28');
    });

    it('sorts all pages by the raw value, with a missing one last both ways', () => {
        render(PAYMENTS);
        press('Page 2');
        sortByAmount();
        expect(footer()).toBe('1-25 of 30');
        expect(shown()[0]).toBe('P-2');
        press('Page 2');
        expect(shown().at(-1)).toBe('P-1');
        sortByAmount();
        expect(shown()[0]).toBe('P-30');
        press('Page 2');
        expect(shown().at(-1)).toBe('P-1');
        sortByAmount();
        expect(
            container.querySelector(':scope th[aria-sort="ascending"]')
                ?.textContent,
        ).toBe('Amount');
    });

    function searchField(): HTMLInputElement {
        const input = container.querySelector(':scope input[type="search"]');
        if (!(input instanceof HTMLInputElement)) throw new Error('No search');
        return input;
    }

    it('searches every page, and Clear filters keeps its place and the order', () => {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={PAYMENTS}
                    headerActions={<button type="button">All ledgers</button>}
                    rowId={(row) => row.id}
                />,
            );
        });
        expect(button('Clear filters').disabled).toBe(true);
        sortByAmount();
        expect(button('Clear filters').disabled).toBe(true);
        typeInto(searchField(), 'p-1');
        expect(footer()).toBe('1-11 of 11');
        press('Clear filters');
        expect(footer()).toBe('1-25 of 30');
        expect(searchField().value).toBe('');
        expect(document.activeElement).toBe(searchField());
        expect(shown()[0]).toBe('P-2');
    });

    it('shows the bar from ten rows, and keeps it while a search is on', () => {
        render(PAYMENTS.slice(0, 9));
        expect(container.querySelector(':scope input')).toBeNull();
        expect(footer()).toBe('');
        render(PAYMENTS.slice(0, 10));
        typeInto(searchField(), 'nothing like this');
        expect(shown()).toEqual([]);
        expect(searchField().value).toBe('nothing like this');
        expect(
            container.querySelectorAll(':scope [data-slot="empty"]'),
        ).toHaveLength(1);
        expect(footer()).toBe('');
    });

    it('keeps the bar when a server filter leaves few rows', () => {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={PAYMENTS.slice(0, 2)}
                    totalRows={30}
                />,
            );
        });
        expect(searchField()).toBeDefined();
    });

    function foldedLabels(): (string | undefined)[] {
        return [
            ...container.querySelectorAll<HTMLElement>(
                ':scope tbody tr:first-child td',
            ),
        ]
            .filter((cell) => cell.className.includes('table-cards:hidden!'))
            .map((cell) => cell.dataset.label);
    }

    it('folds the values after the third behind a toggle on the phone', () => {
        act(() => {
            root.render(
                <DataTable
                    columns={[
                        ...COLUMNS,
                        { accessorKey: 'ledger', header: 'Bank', id: 'bank' },
                        { accessorKey: 'ledger', header: 'Type', id: 'type' },
                    ]}
                    data={PAYMENTS.slice(0, 2)}
                />,
            );
        });
        expect(foldedLabels()).toEqual(['Bank', 'Type']);
        press('Show details');
        expect(foldedLabels()).toEqual([]);
        press('Hide details');
        expect(foldedLabels()).toEqual(['Bank', 'Type']);
    });

    it('opens a row by its name and by a click anywhere in the row', () => {
        const onRowOpen = vi.fn();
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={PAYMENTS.slice(0, 2)}
                    onRowOpen={onRowOpen}
                />,
            );
        });
        press('P-1');
        expect(onRowOpen).toHaveBeenCalledTimes(1);
        const cells =
            container.querySelectorAll<HTMLElement>(':scope tbody td');
        act(() => {
            cells[0]?.click();
        });
        expect(onRowOpen).toHaveBeenCalledTimes(2);
        expect(onRowOpen).toHaveBeenLastCalledWith(PAYMENTS[0]);
    });

    it('follows the link in the name when the row is clicked', () => {
        const onFollow = vi.fn((event: Event) => event.preventDefault());
        act(() => {
            root.render(
                <DataTable
                    columns={[
                        {
                            accessorKey: 'id',
                            cell: () => (
                                <a href="https://example.com/payment">
                                    Payment
                                </a>
                            ),
                            header: 'Payment',
                            meta: { isRowHeader: true },
                        },
                        { accessorKey: 'ledger', header: 'Ledger' },
                    ]}
                    data={PAYMENTS.slice(0, 1)}
                />,
            );
        });
        container.querySelector('a')?.addEventListener('click', onFollow);
        act(() => {
            container.querySelector<HTMLElement>(':scope tbody td')?.click();
        });
        expect(onFollow).toHaveBeenCalledOnce();
    });

    it('leaves the tools off a short comparison and the order of a sequence alone', () => {
        render(PAYMENTS.slice(0, 5), DataTableKind.Comparison);
        expect(container.querySelector(':scope input')).toBeNull();
        expect(footer()).toBe('');
        expect(button('Amount')).toBeDefined();
        render(PAYMENTS, DataTableKind.Sequence);
        expect(shown()).toHaveLength(30);
        expect(container.querySelector(':scope thead button')).toBeNull();
    });
});
