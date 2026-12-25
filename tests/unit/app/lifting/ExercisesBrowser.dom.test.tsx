import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    chooseRowAction,
    confirmRowAction,
    rowActionsTriggers,
} from '../../components/rowActionsMenu';

const harness = vi.hoisted(() => ({
    created: [] as unknown[],
    deleted: [] as unknown[],
    hasOwn: true,
    updated: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const recorded = (sink: unknown[]) => ({
        mutation: () => ({
            isPending: false,
            mutate: (input: unknown) => {
                sink.push(input);
            },
            variables: undefined,
        }),
    });
    const exercise = {
        equipment: 'barbell',
        force: 'push',
        instructions: 'Lie face down.',
        mechanic: 'compound',
        primaryMuscle: 'chest',
        secondaryMuscles: ['triceps'],
        tags: ['garage'],
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: {
                    createCustom: recorded(harness.created),
                    deleteCustom: recorded(harness.deleted),
                    list: {
                        query: () => ({
                            data: [
                                {
                                    ...exercise,
                                    id: 'own',
                                    isCustom: true,
                                    name: 'Garage press',
                                    slug: 'garage-press',
                                },
                                {
                                    ...exercise,
                                    id: 'library',
                                    isCustom: false,
                                    name: 'Barbell Bench Press',
                                    slug: 'barbell-bench-press',
                                },
                            ].flatMap((row) =>
                                harness.hasOwn
                                    ? [row]
                                    : Array.from({ length: 6 }, (_, index) => ({
                                          ...row,
                                          id: `${row.id}-${String(index)}`,
                                          isCustom: false,
                                      })),
                            ),
                            isError: false,
                        }),
                    },
                    updateCustom: recorded(harness.updated),
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { AddExerciseButton } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseDialog');
const { ExercisesBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser');

async function submitDialog(): Promise<void> {
    await act(async () => {
        document
            .querySelector<HTMLFormElement>('[role="dialog"] form')
            ?.requestSubmit();
        await Promise.resolve();
    });
}

describe('the exercise library', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.created.length = 0;
        harness.deleted.length = 0;
        harness.hasOwn = true;
        harness.updated.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('sorts by name and offers a menu for own exercises only', () => {
        act(() => root.render(<ExercisesBrowser />));
        const names = [
            ...container.querySelectorAll(':scope tbody a[href]'),
        ].map((link) => link.textContent);
        expect(names).toEqual(['Barbell Bench Press', 'Garage press']);
        expect(rowActionsTriggers('Garage press')).toHaveLength(1);
        expect(rowActionsTriggers('Barbell Bench Press')).toHaveLength(0);
    });

    it('says once that there are no own exercises', () => {
        harness.hasOwn = false;
        act(() => root.render(<ExercisesBrowser />));
        act(() =>
            [...container.querySelectorAll('button')]
                .find((button) => button.textContent.includes('Only my own'))
                ?.click(),
        );
        expect(container.textContent).toContain(
            'You have no exercises of your own yet',
        );
        expect(container.textContent).not.toContain('No matching exercises');
    });

    it('deletes an own exercise after the question', () => {
        act(() => root.render(<ExercisesBrowser />));
        chooseRowAction('Garage press', 'Delete');
        expect(document.body.textContent).toContain('Delete “Garage press”?');
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: 'own' }]);
    });

    it('keeps the description and the hidden details when an exercise is saved', async () => {
        act(() => root.render(<ExercisesBrowser />));
        chooseRowAction('Garage press', 'Edit');
        await submitDialog();
        await vi.waitFor(() =>
            expect(harness.updated).toEqual([
                {
                    equipment: 'barbell',
                    force: 'push',
                    id: 'own',
                    instructions: 'Lie face down.',
                    mechanic: 'compound',
                    name: 'Garage press',
                    primaryMuscle: 'chest',
                    secondaryMuscles: ['triceps'],
                    tags: ['garage'],
                },
            ]),
        );
    });

    it('chooses nothing for a new exercise and marks every empty field', async () => {
        act(() => root.render(<AddExerciseButton />));
        act(() => container.querySelector('button')?.click());
        await submitDialog();
        await vi.waitFor(() =>
            expect(document.querySelectorAll('[role="alert"]')).toHaveLength(5),
        );
        expect(harness.created).toEqual([]);
    });
});
