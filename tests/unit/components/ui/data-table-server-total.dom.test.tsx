import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DataTable, type DataTableColumn } from '~/components/ui/data-table';

interface Ledger {
    readonly name: string;
}

const COLUMNS: DataTableColumn<Ledger>[] = [
    { accessorKey: 'name', header: 'Ledger', meta: { isRowHeader: true } },
];

const ROWS: Ledger[] = [{ name: 'Alpha' }, { name: 'Beta' }, { name: 'Gamma' }];

const PAGINATION = {
    hasNextPage: true,
    onPageIndexChange: vi.fn(),
    pageIndex: 0,
    pageSize: 25,
    totalCount: 300,
};

describe('a server-paged table', () => {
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

    it('never searches or sorts only the rows of the loaded page', () => {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={ROWS}
                    serverPagination={PAGINATION}
                />,
            );
        });
        expect(container.textContent).toContain('1 to 3 of 300');
        expect(container.querySelector(':scope input')).toBeNull();
        expect(container.querySelector(':scope thead button')).toBeNull();
    });

    it('hands the search and the order to the server', () => {
        const search = vi.fn();
        const sort = vi.fn();
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={ROWS}
                    onSortingChange={sort}
                    search={{ onChange: search, value: 'nothing here' }}
                    serverPagination={PAGINATION}
                />,
            );
        });
        expect(container.querySelectorAll(':scope tbody tr')).toHaveLength(3);
        act(() => {
            container
                .querySelector<HTMLButtonElement>(':scope thead button')
                ?.click();
        });
        expect(sort).toHaveBeenCalledWith([{ desc: false, id: 'name' }]);
    });
});
