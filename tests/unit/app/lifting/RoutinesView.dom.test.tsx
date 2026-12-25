import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { chooseRowAction } from '../../components/rowActionsMenu';

const LEG_DAY_ID = '00000000-0000-4000-8000-000000000301';
const PULL_DAY_ID = '00000000-0000-4000-8000-000000000302';

interface StartOptions {
    readonly onError?: (error: { message: string }) => void;
}

const harness = vi.hoisted(() => ({
    isStartPending: false,
    started: [] as unknown[],
    startOptions: undefined as StartOptions | undefined,
    updated: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: { list: { query: () => ({ data: [] }) } },
                routine: {
                    create: { mutation: () => ({ isPending: false }) },
                    delete: {
                        mutation: () => ({
                            isPending: false,
                            mutate: vi.fn(),
                            variables: undefined,
                        }),
                    },
                    list: {
                        query: () => ({
                            data: [
                                {
                                    blocks: [
                                        {
                                            exerciseSlug: 'barbell-squat',
                                            restSeconds: 90,
                                            sets: 3,
                                        },
                                    ],
                                    id: LEG_DAY_ID,
                                    lastStartedAt: null,
                                    name: 'Leg day',
                                },
                                {
                                    blocks: [
                                        { exerciseSlug: 'pull-up', sets: 3 },
                                    ],
                                    id: PULL_DAY_ID,
                                    lastStartedAt: null,
                                    name: 'Pull day',
                                },
                            ],
                            isLoading: false,
                        }),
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
                workout: {
                    start: {
                        mutation: (options: StartOptions) => {
                            harness.startOptions = options;
                            return {
                                isPending: harness.isStartPending,
                                mutate: (input: unknown) => {
                                    harness.started.push(input);
                                },
                            };
                        },
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { RoutinesView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView');

describe('RoutinesView start buttons', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.isStartPending = false;
        harness.started.length = 0;
        harness.startOptions = undefined;
        harness.updated.length = 0;
        vi.mocked(toast.error).mockClear();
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

    function render(): void {
        act(() => {
            root.render(
                <RoutinesView
                    exerciseNames={{ 'barbell-squat': 'Barbell Squat' }}
                />,
            );
        });
    }

    function startButtons(): HTMLButtonElement[] {
        return [...container.querySelectorAll('button')].filter(
            (button) => button.textContent.trim() === 'Start workout',
        );
    }

    it('names the exercises of a routine', () => {
        render();
        expect(container.textContent).toContain('Barbell Squat');
        expect(container.textContent).toContain('Not done yet');
    });

    it('saves a changed routine and keeps its rest time', async () => {
        render();
        chooseRowAction('Leg day', 'Edit');
        const sets = [
            ...document.querySelectorAll<HTMLInputElement>(
                '[role="dialog"] input',
            ),
        ].find(({ value }) => value === '3');
        if (sets === undefined) throw new Error('no field for the sets');
        act(() => {
            Object.getOwnPropertyDescriptor(
                HTMLInputElement.prototype,
                'value',
            )?.set?.call(sets, '4');
            sets.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await act(async () => {
            document
                .querySelector<HTMLFormElement>('[role="dialog"] form')
                ?.requestSubmit();
            await Promise.resolve();
        });
        await vi.waitFor(() =>
            expect(harness.updated).toEqual([
                {
                    blocks: [
                        {
                            exerciseSlug: 'barbell-squat',
                            isCustom: false,
                            restSeconds: 90,
                            sets: 4,
                        },
                    ],
                    id: LEG_DAY_ID,
                    name: 'Leg day',
                },
            ]),
        );
    });

    it('starts the chosen routine', () => {
        render();
        act(() => {
            startButtons()[1]?.click();
        });
        expect(harness.started).toEqual([{ routineId: PULL_DAY_ID }]);
    });

    it('cannot start twice while a workout is starting', () => {
        harness.isStartPending = true;
        render();
        const starting = [...container.querySelectorAll('button')].filter(
            (button) => button.textContent.trim() === 'Starting…',
        );
        expect(starting.map(({ disabled }) => disabled)).toEqual([true, true]);
    });

    it('shows a toast when the workout could not be started', () => {
        render();
        act(() => {
            harness.startOptions?.onError?.({ message: 'Could not start' });
        });
        expect(toast.error).toHaveBeenCalledWith('Could not start');
    });
});
