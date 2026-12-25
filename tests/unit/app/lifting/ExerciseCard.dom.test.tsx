import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { type UnitWeight } from '~/lib/lifting/types';

import {
    chooseRowAction,
    confirmRowAction,
} from '../../components/rowActionsMenu';

const harness = vi.hoisted(() => ({
    completed: [] as unknown[],
    deleted: [] as unknown[],
    recorder: (sink: unknown[]) => () => ({
        isPending: false,
        mutate: (input: unknown) => {
            sink.push(input);
        },
        mutateAsync: (input: unknown) => {
            sink.push(input);
            return Promise.resolve({ ok: true });
        },
    }),
    removed: [] as unknown[],
    updated: [] as unknown[],
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { recorder } = harness;

    return trpcDoubleReact({
        procedures: {
            lifting: {
                set: {
                    complete: {
                        mutation: recorder(harness.completed),
                    },
                    create: { mutation: recorder([]) },
                    delete: { mutation: recorder(harness.deleted) },
                    update: { mutation: recorder(harness.updated) },
                },
                workout: {
                    removeExercise: {
                        mutation: recorder(harness.removed),
                    },
                },
            },
            queryClient: () => ({
                lifting: {
                    workout: { getActive: { invalidate: vi.fn() } },
                },
            }),
        },
    });
});

const { ExerciseCard } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/ExerciseCard');
const { TooltipProvider } = await import('~/components/ui/tooltip');

const PENDING_SET_ID = '00000000-0000-4000-8000-000000000041';
const WORKOUT_EXERCISE_ID = '00000000-0000-4000-8000-000000000043';

function copiedWorkoutExercise(completedAt: Date | null) {
    return {
        exercise: {
            defaultRestSeconds: 120,
            equipment: 'barbell',
            name: 'Back squat',
        },
        exerciseId: '00000000-0000-4000-8000-000000000042',
        id: WORKOUT_EXERCISE_ID,
        order: 1,
        sets: [
            {
                completedAt,
                distanceM: null,
                durationS: null,
                id: PENDING_SET_ID,
                isPr: false,
                notes: 'Belt',
                order: 1,
                reps: 5,
                rir: null,
                rpe: null,
                tempo: null,
                type: 'warmup',
                weightKg: 100,
                workoutExerciseId: WORKOUT_EXERCISE_ID,
            },
        ],
        supersetGroup: null,
        workoutId: '00000000-0000-4000-8000-000000000044',
    };
}

describe('ExerciseCard', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.completed.length = 0;
        harness.deleted.length = 0;
        harness.removed.length = 0;
        harness.updated.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function renderCard(
        onRequestRest: (seconds: number) => void,
        completedAt: Date | null = null,
        unitWeight: UnitWeight = 'kg',
    ) {
        act(() => {
            root.render(
                <TooltipProvider>
                    <ExerciseCard
                        availablePlatesKg={[20, 10, 5]}
                        barWeightKg={20}
                        defaultRestSeconds={90}
                        onRequestRest={onRequestRest}
                        onUnsavedChange={vi.fn()}
                        unitDistance="m"
                        unitWeight={unitWeight}
                        workoutExercise={
                            copiedWorkoutExercise(completedAt) as never
                        }
                    />
                </TooltipProvider>,
            );
        });
    }

    it('shows and stores the same weight after a change from kg to lb', async () => {
        renderCard(vi.fn());
        renderCard(vi.fn(), null, 'lb');
        const [weight] = container.querySelectorAll('input');
        expect(weight?.value).toBe('220.46');
        await act(async () => {
            container.querySelector('form')?.requestSubmit();
            await Promise.resolve();
        });
        expect(harness.updated).toEqual([
            expect.objectContaining({ weightKg: 100 }),
        ]);
    });

    it('persists completion when a pending copied set is completed', async () => {
        const onRequestRest = vi.fn();
        renderCard(onRequestRest);
        const complete = container.querySelector('[aria-label="Complete set"]');
        if (!(complete instanceof HTMLElement)) {
            throw new TypeError('no Complete set button');
        }
        await act(async () => {
            complete.click();
            await Promise.resolve();
        });

        expect(harness.updated).toEqual([
            expect.objectContaining({ notes: 'Belt', type: 'warmup' }),
        ]);
        expect(harness.completed).toEqual([
            expect.objectContaining({ id: PENDING_SET_ID }),
        ]);
        expect(onRequestRest).toHaveBeenCalledWith(120);
    });

    it('draws the plates for the next open set', () => {
        renderCard(vi.fn());
        act(() => {
            container
                .querySelector<HTMLElement>(
                    '[aria-label="Show or hide plates"]',
                )
                ?.click();
        });
        expect(
            container.querySelector('[data-slot="plates"]')?.textContent,
        ).toBe('Per side: 20 + 20. Total with the bar: 100 kg.');
    });

    it('says how many sets are done and what the last one was', () => {
        renderCard(vi.fn(), new Date('2026-10-18T09:00:00Z'));
        expect(container.textContent).toContain(
            '1 of 1 set done · Last set: 100 kg × 5',
        );
    });

    it('starts no rest when a finished set is only corrected', async () => {
        const onRequestRest = vi.fn();
        renderCard(onRequestRest, new Date('2026-10-18T09:00:00Z'));
        await act(async () => {
            container.querySelector('form')?.requestSubmit();
            await Promise.resolve();
        });
        expect(harness.updated).toHaveLength(1);
        expect(onRequestRest).not.toHaveBeenCalled();
    });

    it('deletes a set from its row menu only after the delete is confirmed', () => {
        renderCard(vi.fn());
        chooseRowAction('Set 1, Warm-up', 'Delete');
        expect(harness.deleted).toEqual([]);
        expect(document.body.textContent).toContain(
            'Delete “Set 1, Warm-up” of Back squat?',
        );
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: PENDING_SET_ID }]);
    });

    it('removes the exercise from its menu only after the removal is confirmed', () => {
        renderCard(vi.fn());
        chooseRowAction('Back squat', 'Remove exercise');
        expect(harness.removed).toEqual([]);
        confirmRowAction('Remove');
        expect(harness.removed).toEqual([{ id: WORKOUT_EXERCISE_ID }]);
    });
});
