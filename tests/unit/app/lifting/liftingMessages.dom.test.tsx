import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import { beforeEach, expect, it, vi } from 'vitest';

import { useProgramActions } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/useEnrollment';
import { useStartWorkout } from '~/app/[locale]/(dashboard)/profile/lifting/_components/useStartWorkout';
import type { UserProgramStatus } from '~/lib/lifting/types';

const harness = vi.hoisted(() => ({ resumed: false }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({
    toast: { error: vi.fn(), info: vi.fn(), success: vi.fn() },
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('~tests/stubs/trpcDouble');
    const answering = (answer: () => unknown) => ({
        mutation: (options: {
            readonly onSuccess: (data: unknown, input: unknown) => unknown;
        }) => ({
            mutate: (input: unknown) => {
                options.onSuccess(answer(), input);
            },
        }),
    });
    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    updateEnrollment: answering(() => ({ ok: true })),
                },
                workout: {
                    start: answering(() => ({ resumed: harness.resumed })),
                },
            },
            queryClient: () => ({}),
        },
    });
});

function press(useAction: () => () => void): void {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    function Probe() {
        const run = useAction();
        return <button onClick={run} type="button" />;
    }
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    act(() => root.render(<Probe />));
    act(() => container.querySelector('button')?.click());
    act(() => root.unmount());
    vi.unstubAllGlobals();
}

beforeEach(() => {
    vi.clearAllMocks();
});

it.each<[UserProgramStatus, string]>([
    ['active', 'On to the next day.'],
    ['completed', 'Program completed.'],
])('says what happened to a program that is %s now', (status, message) => {
    press(() => {
        const { advance } = useProgramActions();
        return () => advance.mutate({ id: 'enrollment', status });
    });
    expect(toast.success).toHaveBeenCalledWith(message);
});

it.each([
    [true, { routineId: 'leg-day' }, 1],
    [
        true,
        { programDayRef: { day: 1, userProgramId: 'enrollment', week: 1 } },
        1,
    ],
    [false, { routineId: 'leg-day' }, 0],
    [true, {}, 0],
])(
    'tells that another workout is still open (open %s, started from %o)',
    (isResumed, input, times) => {
        harness.resumed = isResumed;
        press(() => {
            const start = useStartWorkout(false);
            return () => start.mutate(input);
        });
        expect(toast.info).toHaveBeenCalledTimes(times);
    },
);
