import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';

interface Exercise {
    readonly muscle: string;
    readonly name: string;
}

const COLUMNS: DataTableColumn<Exercise>[] = [
    { accessorKey: 'name', header: 'Name', meta: { isRowHeader: true } },
    { accessorKey: 'muscle', header: 'Muscle' },
];

const EXERCISES: Exercise[] = Array.from({ length: 12 }, (_, index) => ({
    muscle: index === 0 ? 'Neck' : 'Chest',
    name: `Exercise ${String(index)}`,
}));

describe('the choice field of a table column', () => {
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

    function render(data: Exercise[]) {
        act(() => {
            root.render(
                <DataTable
                    columns={COLUMNS}
                    data={data}
                    headerActions={(table) => (
                        <>
                            <button
                                onClick={() =>
                                    table
                                        .getColumn('muscle')
                                        ?.setFilterValue('Neck')
                                }
                                type="button"
                            >
                                Choose
                            </button>
                            <DataTableFacetSelect
                                column={table.getColumn('muscle')}
                                label="Muscle"
                                placeholder="All muscles"
                            />
                        </>
                    )}
                    totalRows={12}
                />,
            );
        });
    }

    function chosen(): string | undefined {
        return container.querySelector(
            ':scope [role="combobox"][aria-label="Muscle"]',
        )?.textContent;
    }

    it('keeps showing the chosen value when no row has it any more', () => {
        render(EXERCISES);
        expect(chosen()).toBe('All muscles');
        act(() => {
            [...container.querySelectorAll('button')]
                .find(({ textContent }) => textContent === 'Choose')
                ?.click();
        });
        expect(chosen()).toBe('Neck');
        render(EXERCISES.slice(1));
        expect(chosen()).toBe('Neck');
    });
});
