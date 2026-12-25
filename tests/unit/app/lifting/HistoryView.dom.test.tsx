import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    chooseRowAction,
    confirmRowAction,
} from '../../components/rowActionsMenu';

const WORKOUT_ID = '00000000-0000-4000-8000-000000000061';

const harness = vi.hoisted(() => ({
    deleted: [] as unknown[],
    listed: [] as unknown[],
    updated: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                settings: {
                    get: {
                        query: () => ({ data: { unitWeight: 'kg' } }),
                    },
                },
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
                                        recordCount: 2,
                                        setCount: 19,
                                        startedAt: new Date(
                                            '2026-10-01T09:00:00Z',
                                        ),
                                        volumeKg: 13_862.5,
                                    },
                                ],
                                isLoading: false,
                            };
                        },
                    },
                    update: {
                        mutation: () => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.updated.push(input);
                            },
                        }),
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { HistoryView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView');

async function submitDialog(): Promise<void> {
    await act(async () => {
        document.querySelector('form')?.requestSubmit();
        await Promise.resolve();
    });
    await act(async () => {
        await Promise.resolve();
    });
}

function typeInto(name: string, value: string): void {
    const input = document.querySelector<HTMLInputElement>(
        `input[name="${CSS.escape(name)}"]`,
    );
    if (input === null) throw new Error(`no ${name} field`);
    act(() => {
        Object.getOwnPropertyDescriptor(
            HTMLInputElement.prototype,
            'value',
        )?.set?.call(input, value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
    });
}

describe('HistoryView row menu', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.deleted.length = 0;
        harness.updated.length = 0;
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

    it('links the workout page from the name and tells what was done', () => {
        const row = container.querySelector(':scope tbody tr');
        expect(row?.querySelector('a')?.getAttribute('href')).toBe(
            `/profile/lifting/workouts/${WORKOUT_ID}`,
        );
        expect(
            [...(row?.children ?? [])].slice(2, 6).map((x) => x.textContent),
        ).toEqual(['1 h', '19', '13,863 kg', '2']);
    });

    it('deletes a workout only after the delete is confirmed', () => {
        chooseRowAction('Workout', 'Delete');
        expect(harness.deleted).toEqual([]);
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: WORKOUT_ID }]);
    });

    it('names the workout in the delete question', () => {
        chooseRowAction('Workout', 'Delete');
        expect(document.body.textContent).toContain(
            'Delete “Workout” of 1 Oct 2026?',
        );
    });

    it('saves the name, body weight and notes of a workout', async () => {
        chooseRowAction('Workout', 'Edit');
        typeInto('name', 'Leg day');
        typeInto('bodyweightKg', '80.5');
        await submitDialog();
        expect(harness.updated).toEqual([
            {
                bodyweightKg: 80.5,
                id: WORKOUT_ID,
                name: 'Leg day',
                notes: null,
            },
        ]);
    });

    it('keeps the body weight empty when nothing is filled in', async () => {
        chooseRowAction('Workout', 'Edit');
        await submitDialog();
        expect(harness.updated).toEqual([
            { bodyweightKg: null, id: WORKOUT_ID, name: null, notes: null },
        ]);
    });
});
