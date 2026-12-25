import { useQuery } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { PENDING_WORKOUT } from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { WorkoutDetailView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail';
import { TooltipProvider } from '~/components/ui/tooltip';
import { createQueryClient } from '~/trpc/query-client';
import { useTRPC } from '~/trpc/react';

import { AnsweringTrpc } from '../accounting/AnsweringTrpc';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));

function ActiveWorkoutName() {
    const api = useTRPC();
    const active = useQuery(api.lifting.workout.getActive.queryOptions());
    return <p>{active.data?.name}</p>;
}

async function settle(): Promise<void> {
    await new Promise((resolve) => {
        setTimeout(resolve, 20);
    });
}

describe.each<[string, ReactNode]>([
    [
        'the page of a workout',
        <WorkoutDetailView
            initial={{ ...PENDING_WORKOUT, name: 'Old name' }}
            key="detail"
        />,
    ],
    ['another lifting query', <ActiveWorkoutName key="active" />],
])('%s, opened again with the back button', (_name, page) => {
    const workout = { name: 'Old name' };
    const read = vi.fn(() => ({ ...PENDING_WORKOUT, name: workout.name }));
    const client = createQueryClient();
    let container: HTMLDivElement;
    let root: Root;

    async function show(screen: ReactNode) {
        await act(async () => {
            root.render(
                <AnsweringTrpc
                    answer={(path) =>
                        path.startsWith('lifting.workout.')
                            ? read()
                            : { unitWeight: 'kg' }
                    }
                    client={client}
                >
                    <TooltipProvider>{screen}</TooltipProvider>
                </AnsweringTrpc>,
            );
            await settle();
        });
    }

    async function shows(name: string) {
        await vi.waitFor(async () => {
            await act(settle);
            expect(container.textContent).toContain(name);
        });
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        workout.name = 'Old name';
        read.mockClear();
        client.clear();
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllGlobals();
    });

    it('shows what was changed in the meantime', async () => {
        await show(page);
        await shows('Old name');
        await show(null);
        workout.name = 'New name';
        await client.invalidateQueries({ queryKey: [['lifting', 'workout']] });
        await show(page);
        await shows('New name');
        expect(read).toHaveBeenCalledTimes(2);
    });

    it('asks nothing again when nothing was changed', async () => {
        await show(page);
        await shows('Old name');
        await show(null);
        await show(page);
        await shows('Old name');
        expect(read).toHaveBeenCalledTimes(1);
    });
});
