import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { toast } from 'sonner';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_SETTINGS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { routes } from '~/lib/site/routes';

const WORKOUT_ID = '00000000-0000-4000-8000-000000000501';

interface DiscardOptions {
    readonly onError: (error: { readonly message: string }) => Promise<void>;
}

interface Harness {
    active: unknown;
    readonly discarded: unknown[];
    readonly ended: unknown[];
    readonly invalidate: () => Promise<void>;
    readonly pushed: unknown[];
    readonly recorded: (sink: unknown[]) => { mutation: () => object };
}

interface StartOptions {
    readonly onSuccess: (
        data: { readonly resumed: boolean },
        input: { readonly routineId?: string },
    ) => Promise<void>;
}

const harness = vi.hoisted((): Harness => ({
    active: undefined,
    discarded: [],
    ended: [],
    invalidate: vi.fn(() => Promise.resolve()),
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
                    discard: {
                        mutation: ({ onError }: DiscardOptions) => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.discarded.push(input);
                                void onError({ message: 'It has sets.' });
                            },
                        }),
                    },
                    end: recorded(harness.ended),
                    getActive: {
                        invalidate: harness.invalidate,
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
                                void options.onSuccess({ resumed: false }, {});
                            },
                        }),
                    },
                },
            },
            queryClient: () => ({
                lifting: {
                    workout: {
                        getActive: { invalidate: harness.invalidate },
                        invalidate: vi.fn(),
                    },
                },
            }),
        },
    });
});

const { LogShell } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell');
const { TooltipProvider } = await import('~/components/ui/tooltip');

function loggedSet(completedAt: Date | null) {
    return {
        completedAt,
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
    };
}

function openWorkout(sets: readonly unknown[], startedAt = new Date()) {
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
        startedAt,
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
        harness.discarded.length = 0;
        vi.mocked(harness.invalidate).mockClear();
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
        expect(harness.discarded).toEqual([{ id: WORKOUT_ID }]);
        expect(harness.ended).toEqual([]);
    });

    it('loads the workout again when the server refuses to delete it', async () => {
        harness.active = openWorkout([]);
        render();
        await press('Finish');
        await press('Delete');
        expect(toast.error).toHaveBeenCalledWith('It has sets.');
        expect(harness.invalidate).toHaveBeenCalledTimes(1);
    });

    it('tells about a changed set that is not saved before it finishes', async () => {
        harness.active = openWorkout([loggedSet(new Date())]);
        render();
        const weight = document.querySelector<HTMLInputElement>('input');
        if (weight === null) throw new Error('no weight field');
        act(() => {
            Reflect.set(HTMLInputElement.prototype, 'value', '105', weight);
            weight.dispatchEvent(new Event('input', { bubbles: true }));
        });
        await press('Finish');
        expect(harness.ended).toEqual([]);
        expect(document.body.textContent).toContain(
            '1 set has changes that are not saved. They will be lost.',
        );
    });

    it('says how long a forgotten workout without finished sets will count', async () => {
        const HOURS = 72;
        harness.active = openWorkout(
            [loggedSet(null)],
            new Date(Date.now() - HOURS * 60 * 60 * 1000),
        );
        render();
        await press('Finish');
        expect(document.body.textContent).toContain(
            'It ends now, so it counts as 72 h.',
        );
    });

    it('asks before it finishes while no set is ticked off', async () => {
        harness.active = openWorkout([loggedSet(null)]);
        render();
        await press('Finish');
        expect(harness.ended).toEqual([]);
        await press('Finish workout');
        expect(harness.ended).toEqual([{ endedAt: undefined, id: WORKOUT_ID }]);
    });
});
