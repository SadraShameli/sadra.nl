import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProgramEditor } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramEditor';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { TooltipProvider } from '~/components/ui/tooltip';
import { type LoadedProgramDraft } from '~/lib/lifting/programs/ProgramDraft';

const harness = vi.hoisted(() => ({ created: [] as unknown[] }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                exercise: { list: { query: () => ({ data: [] }) } },
                program: {
                    createCustom: {
                        mutation: () => ({
                            isPending: false,
                            mutate: (input: unknown) => {
                                harness.created.push(input);
                            },
                        }),
                    },
                    updateCustom: {
                        mutation: () => ({ isPending: false, mutate: vi.fn() }),
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

function draftWith(lengthWeeks: number): LoadedProgramDraft {
    return {
        sources: [],
        values: {
            category: 'strength',
            description: '',
            isSameEveryWeek: true,
            lengthWeeks,
            name: 'My plan',
            weeks: [
                {
                    days: [
                        {
                            exercises: [
                                {
                                    id: 'squat',
                                    isCustom: false,
                                    isKept: false,
                                    name: 'Back squat',
                                    percent: '',
                                    reps: '5',
                                    sets: '3',
                                    slug: 'back-squat',
                                    source: null,
                                },
                            ],
                            id: 'day-1',
                            isDeload: false,
                            name: 'Day 1',
                        },
                    ],
                    id: 'week-1',
                },
            ],
        },
    };
}

describe('a program with different weeks', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.created.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it.each([
        ['empty', NaN, 1],
        ['above the limit', 60, 52],
        ['filled in', 8, 8],
    ])(
        'is saved when the number of weeks was %s before',
        async (_name, lengthWeeks, expected) => {
            act(() =>
                root.render(
                    <NavigationBlockerProvider>
                        <TooltipProvider>
                            <ProgramEditor draft={draftWith(lengthWeeks)} />
                        </TooltipProvider>
                    </NavigationBlockerProvider>,
                ),
            );
            act(() =>
                document
                    .querySelector<HTMLElement>('#program-same-every-week')
                    ?.click(),
            );
            await act(async () => {
                container.querySelector('form')?.requestSubmit();
                await Promise.resolve();
            });
            await vi.waitFor(() =>
                expect(harness.created).toEqual([
                    expect.objectContaining({ lengthWeeks: expected }),
                ]),
            );
        },
    );
});
