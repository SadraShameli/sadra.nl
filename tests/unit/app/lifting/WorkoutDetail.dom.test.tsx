import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_WORKOUT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { TooltipProvider } from '~/components/ui/tooltip';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                routine: { create: idle },
                settings: {
                    get: {
                        query: () => ({
                            data: { unitDistance: 'm', unitWeight: 'kg' },
                        }),
                    },
                },
                workout: {
                    delete: idle,
                    get: {
                        query: (
                            _input: unknown,
                            { initialData }: { initialData: unknown },
                        ) => ({ data: initialData, isError: false }),
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { WorkoutDetailView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail');

const [PENDING_EXERCISE] = PENDING_WORKOUT.exercises;
const [PENDING_SET] = PENDING_EXERCISE?.sets ?? [];

describe('the page of a workout', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('keeps every fact of a set, its kind, its record and an exercise without sets', () => {
        if (PENDING_EXERCISE === undefined || PENDING_SET === undefined)
            throw new Error('no sample set');
        const { exercise } = PENDING_EXERCISE;
        act(() => {
            root.render(
                <TooltipProvider>
                    <WorkoutDetailView
                        initial={{
                            ...PENDING_WORKOUT,
                            endedAt: null,
                            exercises: [
                                {
                                    ...PENDING_EXERCISE,
                                    exercise: { ...exercise, name: 'Deadlift' },
                                    id: 'deadlift',
                                    sets: [
                                        {
                                            ...PENDING_SET,
                                            completedAt: new Date(0),
                                            id: 'one',
                                            isPr: true,
                                            reps: 4,
                                            rir: 2,
                                            rpe: 7.5,
                                            tempo: '3-1-1-0',
                                            type: 'topset',
                                            weightKg: 162.5,
                                        },
                                    ],
                                },
                                {
                                    ...PENDING_EXERCISE,
                                    exercise: { ...exercise, name: 'Rower' },
                                    id: 'rower',
                                    sets: [
                                        {
                                            ...PENDING_SET,
                                            distanceM: 2350,
                                            durationS: 720,
                                            id: 'two',
                                            reps: null,
                                            weightKg: null,
                                        },
                                    ],
                                },
                                {
                                    ...PENDING_EXERCISE,
                                    exercise: { ...exercise, name: 'Curl' },
                                    id: 'curl',
                                    sets: [],
                                },
                            ],
                            name: 'Pull day',
                            notes: 'Straps from set 4',
                        }}
                    />
                </TooltipProvider>,
            );
        });
        const rows = [...container.querySelectorAll(':scope tbody tr')].map(
            (row) => [...row.children].map((cell) => cell.textContent),
        );
        expect(rows[0]).toEqual(['Deadlift']);
        expect(rows[1]).toEqual([
            '1Top setRecord',
            '162.5 kg × 4',
            '7.5',
            '2',
            '3-1-1-0',
        ]);
        expect(rows[2]).toEqual(['Rower']);
        expect(rows[3]?.slice(0, 2)).toEqual(['1Not done', '2,350 m, 12:00']);
        expect(
            [...container.querySelectorAll('dd')].map(
                ({ textContent }) => textContent,
            ),
        ).toEqual(['3', '1', '650 kg', '1']);
        expect(rows[4]).toEqual(['CurlNo sets logged']);
        expect(container.querySelector('h1')?.textContent).toBe(
            'Pull dayIn progress',
        );
        expect(container.textContent).toContain('NotesStraps from set 4');
    });
});
