import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_SETTINGS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { routes } from '~/lib/site/routes';

const WORKOUT_ID = '00000000-0000-4000-8000-000000000501';

interface Harness {
    active: unknown;
    readonly deleted: unknown[];
    readonly ended: unknown[];
    readonly pushed: unknown[];
    readonly recorded: (sink: unknown[]) => { mutation: () => object };
}

interface StartOptions {
    readonly onSuccess: () => Promise<void>;
}

const harness = vi.hoisted((): Harness => ({
    active: undefined,
    deleted: [],
    ended: [],
    pushed: [],
    recorded: (sink: unknown[]) => ({
        mutation: () => ({
            isPending: false,
            mutate: (input: unknown) => {
                sink.push(input);
            },
        }),
    }),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: (href: unknown) => {
            harness.pushed.push(href);
        },
    }),
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { recorded } = harness;
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: { list: { query: () => ({ data: [] }) } },
                set: {
                    complete: recorded([]),
                    create: recorded([]),
                    delete: recorded([]),
                    update: recorded([]),
                },
                workout: {
                    addExercise: recorded([]),
                    delete: recorded(harness.deleted),
                    end: recorded(harness.ended),
                    getActive: {
                        query: () => ({
                            data: harness.active,
                            isError: false,
                            isPending: false,
                        }),
                    },
                    removeExercise: recorded([]),
                    start: {
                        mutation: (options: StartOptions) => ({
                            isPending: false,
                            mutate: () => {
                                void options.onSuccess();
                            },
                        }),
                    },
                },
            },
            queryClient: () => ({
                lifting: { workout: { invalidate: vi.fn() } },
            }),
        },
    });
});

const { LogShell } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell');
const { TooltipProvider } = await import('~/components/ui/tooltip');

function openWorkout(sets: readonly unknown[]) {
    return {
        exercises:
            sets.length === 0
                ? []
                : [
                      {
                          exercise: { equipment: 'barbell', name: 'Squat' },
                          id: 'exercise',
                          sets,
                      },
                  ],
        id: WORKOUT_ID,
        name: 'Leg day',
        startedAt: new Date(),
    };
}

async function press(label: string): Promise<void> {
    await act(async () => {
        [...document.querySelectorAll('button')]
            .find((button) => button.textContent.trim() === label)
            ?.click();
        await Promise.resolve();
    });
}

describe('the workout log', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.active = undefined;
        harness.deleted.length = 0;
        harness.ended.length = 0;
        harness.pushed.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    function render(): void {
        act(() =>
            root.render(
                <TooltipProvider>
                    <LogShell initialSettings={PENDING_SETTINGS} />
                </TooltipProvider>,
            ),
        );
    }

    it('starts a workout at once and opens the log', async () => {
        render();
        await press('Start workout');
        await vi.waitFor(() =>
            expect(harness.pushed).toEqual([routes.lifting.log]),
        );
    });

    it('asks to delete a workout without sets instead of keeping it', async () => {
        harness.active = openWorkout([]);
        render();
        await press('Finish');
        expect(harness.ended).toEqual([]);
        expect(document.body.textContent).toContain(
            'Delete the empty workout “Leg day”?',
        );
        await press('Delete');
        expect(harness.deleted).toEqual([{ id: WORKOUT_ID }]);
        expect(harness.ended).toEqual([]);
    });

    it('asks before it finishes while no set is ticked off', async () => {
        harness.active = openWorkout([
            {
                completedAt: null,
                distanceM: null,
                durationS: null,
                id: 'set',
                order: 1,
                reps: 5,
                rir: null,
                rpe: null,
                tempo: null,
                type: 'working',
                weightKg: 100,
            },
        ]);
        render();
        await press('Finish');
        expect(harness.ended).toEqual([]);
        await press('Finish workout');
        expect(harness.ended).toEqual([{ endedAt: undefined, id: WORKOUT_ID }]);
    });
});
