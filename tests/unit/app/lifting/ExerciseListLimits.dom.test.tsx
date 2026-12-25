import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const harness = vi.hoisted(() => ({ available: 0, limits: [] as number[] }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: {
                    deleteCustom: {
                        mutation: () => ({ isPending: false }),
                    },
                    list: {
                        query: ({ limit }: { limit: number }) => {
                            harness.limits.push(limit);
                            return {
                                data: Array.from(
                                    {
                                        length: Math.min(
                                            limit,
                                            harness.available,
                                        ),
                                    },
                                    (_, index) => ({
                                        equipment: 'barbell',
                                        id: `exercise-${index}`,
                                        isCustom: false,
                                        name: `Exercise ${index}`,
                                        primaryMuscle: 'chest',
                                        slug: `exercise-${index}`,
                                    }),
                                ),
                                isError: false,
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

const { AddExerciseSheet } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/AddExerciseSheet');
const { ExercisesBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser');

const LIMIT = 500;
const NOTE = `Only the first ${LIMIT} exercises are listed. Search to find the others.`;

describe('exercise lists that reach their limit', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.limits.length = 0;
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

    it.each([
        [3, false],
        [LIMIT + 1, true],
    ])('names the cut in the library of %i: %s', (available, isCut) => {
        harness.available = available;
        act(() => {
            root.render(<ExercisesBrowser />);
        });
        expect(harness.limits[0]).toBe(LIMIT);
        expect(container.textContent.includes(NOTE)).toBe(isCut);
    });

    it.each([
        [3, false],
        [101, true],
    ])('names the cut in the search over %i: %s', (available, isCut) => {
        harness.available = available;
        act(() => {
            root.render(<AddExerciseSheet onAdd={vi.fn()} />);
        });
        act(() => {
            container.querySelector('button')?.click();
        });
        expect(
            document.body.textContent.includes(
                'Only the first 100 exercises are listed. Search to find the others.',
            ),
        ).toBe(isCut);
    });
});
