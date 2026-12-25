import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DataTable, DataTableKind } from '~/components/ui/data-table';

interface Row {
    readonly name: string;
}

const LABELS = ['Short plan', 'Plan with a long label'] as const;

describe('a data table while its rows load', () => {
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

    it('shows the placeholder a column gives for each row, and a plain one elsewhere', () => {
        act(() => {
            root.render(
                <DataTable<Row>
                    columns={[
                        {
                            accessorFn: (row) => row.name,
                            header: 'Plan',
                            id: 'plan',
                            meta: { pending: (index) => LABELS[index] },
                        },
                        {
                            accessorFn: (row) => row.name,
                            header: 'Net',
                            id: 'net',
                        },
                    ]}
                    data={[]}
                    isLoading
                    kind={DataTableKind.Sequence}
                    skeletonRows={LABELS.length}
                />,
            );
        });
        const rows = [...container.querySelectorAll(':scope tbody tr')];
        expect(rows.map((row) => row.textContent)).toEqual([...LABELS]);
        expect(
            rows.map(
                (row) => row.querySelectorAll('[data-slot="skeleton"]').length,
            ),
        ).toEqual([1, 1]);
    });
});
