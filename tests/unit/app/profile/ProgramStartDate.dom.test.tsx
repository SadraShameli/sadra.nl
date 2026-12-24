import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ProgramsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/ProgramsManager';

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    deleteCustom: idle,
                    listMine: {
                        query: () => ({
                            data: {
                                enrollments: [
                                    {
                                        currentDay: 1,
                                        currentWeek: 1,
                                        id: 'e1',
                                        programId: 'p1',
                                        startDate: '2026-05-31',
                                        status: 'active',
                                    },
                                ],
                                owned: [],
                            },
                            isLoading: false,
                        }),
                    },
                    listOfficial: {
                        query: () => ({
                            data: [{ id: 'p1', name: 'Starting Strength' }],
                            isLoading: false,
                        }),
                    },
                    unenroll: idle,
                },
            },
            queryClient: () => ({}),
        },
    });
});

describe('the start date of a program', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        document.body.replaceChildren();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it.each(['Europe/Amsterdam', 'America/New_York'])(
        'is the stored day in %s',
        (zone) => {
            vi.stubEnv('TZ', zone);
            act(() => root.render(<ProgramsManager />));
            expect(container.textContent).toContain('31 May 2026');
        },
    );
});
