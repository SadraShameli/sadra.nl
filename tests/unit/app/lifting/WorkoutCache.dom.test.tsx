import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';

import { PENDING_WORKOUT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { WorkoutDetailView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail';
import { WorkoutEditDialog } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutEditDialog';
import { TooltipProvider } from '~/components/ui/tooltip';

const harness = vi.hoisted(() => ({
    getOptions: [] as unknown[],
    invalidated: [] as string[],
}));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };
    const invalidate = (name: string) => () => {
        harness.invalidated.push(name);
        return Promise.resolve();
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                routine: { create: idle },
                settings: { get: { query: () => ({ data: undefined }) } },
                workout: {
                    delete: idle,
                    get: {
                        query: (_input: unknown, options: unknown) => {
                            harness.getOptions.push(options);
                            return { data: undefined, isError: false };
                        },
                    },
                    update: {
                        mutation: (options: {
                            readonly onSuccess: () => Promise<void>;
                        }) => ({
                            isPending: false,
                            mutate: () => void options.onSuccess(),
                        }),
                    },
                },
            },
            queryClient: () => ({
                lifting: {
                    workout: {
                        invalidate: invalidate('every workout'),
                        list: { invalidate: invalidate('the list') },
                    },
                },
            }),
        },
    });
});

it('reads a workout from what the server sent and forgets it after an edit', async () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    act(() => {
        root.render(
            <QueryClientProvider client={new QueryClient()}>
                <TooltipProvider>
                    <WorkoutDetailView initial={PENDING_WORKOUT} />
                    <WorkoutEditDialog
                        onClose={vi.fn()}
                        unitWeight="kg"
                        workout={PENDING_WORKOUT}
                    />
                </TooltipProvider>
            </QueryClientProvider>,
        );
    });
    expect(harness.getOptions).toEqual([undefined]);
    await act(async () => {
        document.querySelector('form')?.requestSubmit();
        await Promise.resolve();
    });
    await vi.waitFor(() =>
        expect(harness.invalidated).toEqual(['every workout']),
    );
    act(() => root.unmount());
    vi.unstubAllGlobals();
});
