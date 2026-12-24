import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';

import { recentPrTableColumns } from '~/app/(app)/lifting/_components/shared/prTableColumns';
import { DataTable } from '~/components/ui/data-table';

afterEach(() => {
    document.body.replaceChildren();
    vi.unstubAllGlobals();
});

it('names the exercise of a recent record', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    act(() => {
        root.render(
            <DataTable
                columns={recentPrTableColumns('kg')}
                data={[
                    {
                        achievedAt: new Date('2026-12-19T12:00:00Z'),
                        exerciseId: 'bench',
                        exerciseName: 'Barbell bench press',
                        id: 'record',
                        kind: 'estimated_1rm',
                        reps: 5,
                        setId: null,
                        userId: 'lifter',
                        valueNumeric: 107.9,
                        weightKg: 92.5,
                    },
                ]}
                emptyState={null}
                rowId={(row) => row.id}
            />,
        );
    });
    expect(container.querySelector('thead')?.textContent).toContain('Exercise');
    expect(container.querySelector('tbody')?.textContent).toContain(
        'Barbell bench press',
    );
    act(() => root.unmount());
});
