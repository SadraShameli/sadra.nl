import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProgramEnrollCard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramEnrollCard';

const harness = vi.hoisted(() => ({ enrolled: [] as unknown[] }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const recorded = {
        mutation: () => ({
            isPending: false,
            mutate: (input: unknown) => {
                harness.enrolled.push(input);
            },
        }),
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    cloneToCustom: recorded,
                    enroll: recorded,
                    listMine: {
                        query: () => ({ data: { enrollments: [], owned: [] } }),
                    },
                },
                settings: { get: { query: () => ({ data: undefined }) } },
            },
            queryClient: () => ({}),
        },
    });
});

const PROGRAM = {
    id: '00000000-0000-4000-8000-000000000001',
    name: 'Starting Strength',
    schedule: { weeks: [] },
};

describe('ProgramEnrollCard', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubEnv('TZ', 'Europe/Amsterdam');
        vi.setSystemTime(new Date(2026, 4, 31, 0, 30));
        harness.enrolled.length = 0;
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it('starts the program today, also shortly after midnight', async () => {
        act(() =>
            root.render(<ProgramEnrollCard program={PROGRAM as never} />),
        );
        await act(async () => {
            container.querySelector('form')?.requestSubmit();
            await Promise.resolve();
        });
        await vi.waitFor(() =>
            expect(harness.enrolled).toEqual([
                expect.objectContaining({ startDate: '2026-05-31' }),
            ]),
        );
    });
});
