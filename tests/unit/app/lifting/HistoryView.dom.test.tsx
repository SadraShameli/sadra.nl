import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    chooseRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
} from '../../components/rowActionsMenu';

const WORKOUT_ID = '00000000-0000-4000-8000-000000000061';

const harness = vi.hoisted(() => ({
    deleted: [] as unknown[],
    listed: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                workout: {
                    delete: {
                        mutation: () => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.deleted.push(input);
                            },
                            variables: undefined,
                        }),
                    },
                    list: {
                        query: (input: unknown) => {
                            harness.listed.push(input);
                            return {
                                data: [
                                    {
                                        bodyweightKg: null,
                                        endedAt: new Date(
                                            '2026-10-01T10:00:00Z',
                                        ),
                                        id: WORKOUT_ID,
                                        name: null,
                                        notes: null,
                                        startedAt: new Date(
                                            '2026-10-01T09:00:00Z',
                                        ),
                                    },
                                ],
                                isLoading: false,
                            };
                        },
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { HistoryView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView');

describe('HistoryView row menu', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.deleted.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
        act(() => {
            root.render(<HistoryView />);
        });
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('lists the newest workouts however old they are', () => {
        expect(harness.listed[0]).toEqual({ limit: 200, offset: 0 });
    });

    it('links the workout page from the row menu', () => {
        openRowActions('Workout');
        expect(rowActionItem('Open').getAttribute('href')).toBe(
            `/profile/lifting/workouts/${WORKOUT_ID}`,
        );
    });

    it('deletes a workout only after the delete is confirmed', () => {
        chooseRowAction('Workout', 'Delete');
        expect(harness.deleted).toEqual([]);
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: WORKOUT_ID }]);
    });
});
