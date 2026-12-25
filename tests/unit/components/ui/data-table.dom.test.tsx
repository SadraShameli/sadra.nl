import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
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

function columnsWith(
    names: ReadonlyMap<string, string>,
    onRead?: () => void,
): DataTableColumn<Payment>[] {
    return [
        {
            accessorKey: 'id',
            header: 'Payment',
            meta: { isRowHeader: true },
        },
        {
            accessorFn: ({ ledger }) => {
                onRead?.();
                return names.get(ledger) ?? '';
            },
            header: 'Ledger',
            id: 'ledger',
        },
    ];
}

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
        expect(footer()).toBe('11 results');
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

    function phoneSort(): HTMLElement {
        const found = container.querySelector<HTMLElement>(
            ':scope [role="combobox"][aria-label="Sort by"]',
        );
        if (found === null) throw new Error('No phone sort');
        return found;
    }

    function renderWithLedgerFilter(hasExternalFilters: boolean): void {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={PAYMENTS}
                    hasExternalFilters={hasExternalFilters}
                    headerActions={<button type="button">Ledgers</button>}
                />,
            );
        });
    }

    function filterMark(): Element | null {
        return container.querySelector(':scope [aria-label="Filters are on"]');
    }

    function renderWithVisibility(visibility: Record<string, boolean>): void {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={PAYMENTS.slice(0, 3)}
                    hasColumnsMenu
                    initialColumnVisibility={visibility}
                    key={JSON.stringify(visibility)}
                />,
            );
        });
    }

    function pageSize(): Element | null {
        return container.querySelector(':scope [aria-label="Rows per page"]');
    }

    it('names only the column in the phone sort, and nothing chosen as a hint', () => {
        const columns: DataTableColumn<Payment>[] = [
            ...COLUMNS,
            {
                accessorFn: () => 0,
                header: 'Date',
                id: 'date',
                meta: { kind: DataTableColumnKind.Date },
            },
        ];
        act(() => {
            root.render(<DataTable columns={columns} data={PAYMENTS} />);
        });
        expect(phoneSort().dataset.placeholder).toBeDefined();
        expect(phoneSort().textContent).toBe('Sort by');
        act(() => {
            root.render(
                <DataTable
                    columns={columns}
                    data={PAYMENTS}
                    initialSorting={[{ desc: true, id: 'date' }]}
                    key="sorted"
                />,
            );
        });
        expect(phoneSort().textContent).toBe('Date');
    });

    it('marks the Filters button for a folded filter and not for a search', () => {
        renderWithLedgerFilter(false);
        typeInto(searchField(), 'p-1');
        expect(filterMark()).toBeNull();
        renderWithLedgerFilter(true);
        expect(filterMark()).not.toBeNull();
    });

    it('offers to clear the filters in the message when nothing is found', () => {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={PAYMENTS}
                    headerActions={<button type="button">Ledgers</button>}
                    rowId={(row) => row.id}
                />,
            );
        });
        typeInto(searchField(), 'nothing like this');
        const clear = container.querySelector<HTMLButtonElement>(
            ':scope tbody button',
        );
        expect(clear?.textContent).toBe('Clear filters');
        act(() => {
            clear?.click();
        });
        expect(footer()).toBe('1-25 of 30');
    });

    it('offers columns in a short table only when some are hidden', () => {
        renderWithVisibility({});
        expect(() => button('Columns')).toThrow('No Columns button');
        renderWithVisibility({ ledger: false });
        expect(button('Columns')).toBeDefined();
    });

    describe('with names that arrive after the rows', () => {
        const LATE = PAYMENTS.map((row, index) => ({
            ...row,
            ledger: index < 25 ? 'b' : 'a',
        }));
        const NAMES = new Map([
            ['a', 'Assets'],
            ['b', 'Bank'],
        ]);

        function renderWith(columns: DataTableColumn<Payment>[]): void {
            act(() => {
                root.render(
                    <DataTable
                        columns={columns}
                        data={LATE}
                        getRowCanExpand={() => true}
                        renderExpanded={(row) => `Opened ${row.id}`}
                        rowId={(row) => row.id}
                    />,
                );
            });
        }

        it('shows, finds and sorts every row by its name', () => {
            renderWith(columnsWith(new Map()));
            renderWith(columnsWith(NAMES));
            expect(container.textContent).toContain('Bank');
            typeInto(searchField(), 'bank');
            expect(footer()).toBe('25 results');
            typeInto(searchField(), '');
            press('Ledger');
            expect(shown()[0]).toBe('P-26');
        });

        it('applies a search and an order that were already on', () => {
            renderWith(columnsWith(new Map()));
            press('Ledger');
            typeInto(searchField(), 'bank');
            expect(shown()).toEqual([]);
            renderWith(columnsWith(NAMES));
            expect(footer()).toBe('25 results');
            typeInto(searchField(), '');
            expect(shown()[0]).toBe('P-26');
        });

        it('keeps an opened row open when the names arrive', () => {
            renderWith(columnsWith(new Map()));
            press('Show details');
            renderWith(columnsWith(NAMES));
            expect(container.textContent).toContain('Opened P-1');
        });

        it('keeps the page and the order when the names arrive', () => {
            renderWith(columnsWith(new Map()));
            press('Payment');
            press('Page 2');
            const before = shown();
            renderWith(columnsWith(NAMES));
            expect(footer()).toBe('26-30 of 30');
            expect(shown()).toEqual(before);
        });

        it('reads no value again while the rows and columns stay the same', () => {
            const onRead = vi.fn();
            const columns = columnsWith(NAMES, onRead);
            renderWith(columns);
            typeInto(searchField(), 'bank');
            typeInto(searchField(), '');
            press('Ledger');
            expect(onRead).toHaveBeenCalledTimes(LATE.length);
            press('Page 2');
            renderWith(columns);
            typeInto(searchField(), 'assets');
            expect(onRead).toHaveBeenCalledTimes(LATE.length);
        });
    });

    it('leaves the page size out when all rows fit', () => {
        render(PAYMENTS.slice(0, 12));
        expect(footer()).toBe('12 results');
        expect(pageSize()).toBeNull();
        render(PAYMENTS);
        expect(pageSize()).not.toBeNull();
    });
});
