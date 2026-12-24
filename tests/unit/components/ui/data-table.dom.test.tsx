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
                entry.textContent === label,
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
        expect(footer()).toBe('26 to 30 of 30');
        render(
            PAYMENTS.map((row) =>
                row.id === 'P-28' ? { ...row, ledger: 'Office' } : row,
            ),
        );
        expect(footer()).toBe('26 to 30 of 30');
        expect(container.textContent).toContain('Office');
        render(PAYMENTS.slice(0, 28));
        expect(footer()).toBe('1 to 25 of 28');
    });

    it('sorts all pages by the raw value, with a missing one last both ways', () => {
        render(PAYMENTS);
        press('Page 2');
        sortByAmount();
        expect(footer()).toBe('1 to 25 of 30');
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

    it('searches every page and goes back to all rows with Reset', () => {
        render(PAYMENTS);
        press('Page 2');
        const input = container.querySelector(':scope input[type="search"]');
        if (!(input instanceof HTMLInputElement)) throw new Error('No search');
        typeInto(input, 'p-1');
        expect(footer()).toBe('1 to 11 of 11');
        press('Reset');
        expect(footer()).toBe('1 to 25 of 30');
        expect(input.value).toBe('');
        expect(container.textContent).not.toContain('Reset');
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
