import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_SETTINGS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { TooltipProvider } from '~/components/ui/tooltip';

const NOW = new Date('2026-10-02T12:00:00Z');
const LAST_SET_AT = new Date('2026-10-01T10:00:00Z');
const WORKOUT_ID = '00000000-0000-4000-8000-000000000051';

const harness = vi.hoisted(() => ({
    ended: [] as unknown[],
    isRefused: false,
    startedAt: new Date(0),
    toastError: vi.fn(),
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({
    toast: { error: harness.toastError, success: vi.fn() },
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };
    const set = (order: number, completedAt: Date | null) => ({
        completedAt,
        distanceM: null,
        durationS: null,
        id: `set-${String(order)}`,
        isPr: false,
        notes: null,
        order,
        reps: 5,
        rir: null,
        rpe: null,
        tempo: null,
        type: 'working',
        weightKg: 100,
        workoutExerciseId: 'squat',
    });
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: {
                    list: { query: () => ({ data: [], isError: false }) },
                },
                set: {
                    complete: idle,
                    create: idle,
                    delete: idle,
                    update: idle,
                },
                workout: {
                    addExercise: idle,
                    end: {
                        mutation: (options: {
                            onError?: (error: Error) => void;
                        }) => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.ended.push(input);
                                if (harness.isRefused)
                                    options.onError?.(new Error('refused'));
                            },
                        }),
                    },
                    getActive: {
                        query: () => ({
                            data: {
                                exercises: [
                                    {
                                        exercise: {
                                            defaultRestSeconds: null,
                                            equipment: 'barbell',
                                            name: 'Squat',
                                        },
                                        id: 'squat',
                                        sets: [
                                            set(
                                                1,
                                                new Date(
                                                    '2026-10-01T10:00:00Z',
                                                ),
                                            ),
                                            set(2, null),
                                        ],
                                    },
                                ],
                                id: '00000000-0000-4000-8000-000000000051',
                                name: 'Leg day',
                                startedAt: harness.startedAt,
                            },
                            isError: false,
                            isPending: false,
                        }),
                    },
                    removeExercise: idle,
                    start: idle,
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { LogShell } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell');

function press(label: string) {
    const button = [...document.querySelectorAll('button')].findLast(
        ({ textContent }) => textContent === label,
    );
    if (button === undefined) throw new Error(`no ${label} button`);
    act(() => button.click());
}

describe('finishing a workout', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.ended.length = 0;
        harness.isRefused = false;
        harness.toastError.mockReset();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
        vi.useRealTimers();
    });

    function render(startedAt: string) {
        harness.startedAt = new Date(startedAt);
        act(() => {
            root.render(
                <TooltipProvider>
                    <LogShell initialSettings={PENDING_SETTINGS} />
                </TooltipProvider>,
            );
        });
    }

    it('names the workout and asks first while a set is still open', () => {
        render('2026-10-02T11:00:00Z');
        expect(
            container.querySelector('[data-slot="workout-bar"]')?.textContent,
        ).toBe('Leg day1 hFinish');
        press('Finish');
        expect(harness.ended).toEqual([]);
        expect(document.body.textContent).toContain('Finish “Leg day”?');
        expect(document.body.textContent).toContain(
            '1 set is not ticked off yet.',
        );
        press('Finish workout');
        expect(harness.ended).toEqual([{ id: WORKOUT_ID }]);
    });

    it('offers to end a forgotten workout at the time of its last set', () => {
        render('2026-10-01T09:00:00Z');
        expect(
            container.querySelector('[data-slot="workout-bar"]')?.textContent,
        ).toContain('Open since 1 Oct 2026');
        press('Finish');
        press('Finish workout');
        expect(harness.ended).toEqual([
            { endedAt: LAST_SET_AT, id: WORKOUT_ID },
        ]);
    });

    it('says so when the server refuses', () => {
        harness.isRefused = true;
        render('2026-10-02T11:00:00Z');
        press('Finish');
        press('Finish workout');
        expect(harness.toastError).toHaveBeenCalledWith('refused');
    });
});
