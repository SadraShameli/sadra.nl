import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';

const harness = vi.hoisted(() => ({
    idle: () => ({ isPending: false, mutate: vi.fn(), variables: undefined }),
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    deleteCustom: { mutation: harness.idle },
                    listMine: {
                        query: () => ({
                            data: { enrollments: [], owned: [] },
                            isLoading: false,
                        }),
                    },
                    listOfficial: {
                        query: () => ({ data: [], isLoading: false }),
                    },
                    unenroll: { mutation: harness.idle },
                },
                workout: {
                    delete: { mutation: harness.idle },
                    list: {
                        query: () => ({ data: [], isLoading: false }),
                    },
                    update: { mutation: harness.idle },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const { DashboardPage } = await import('~/components/dashboard');
const { ProgramsManager } =
    await import('~/app/[locale]/(dashboard)/profile/_components/lifting/ProgramsManager');
const { WorkoutsManager } =
    await import('~/app/[locale]/(dashboard)/profile/_components/lifting/WorkoutsManager');

describe('empty lifting collections on the profile', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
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

    function linkTexts(): string[] {
        return [...container.querySelectorAll('a')].map(
            (link) => link.textContent,
        );
    }

    it('leaves Start workout to the header and hides the workouts toolbar and table', () => {
        act(() => {
            root.render(
                <DashboardPage description="" title="Workouts">
                    <WorkoutsManager />
                </DashboardPage>,
            );
        });
        expect(linkTexts()).toEqual([]);
        expect(container.textContent).toContain('No workouts yet');
        expect(container.querySelector('input')).toBeNull();
        expect(container.querySelector('table')).toBeNull();
    });

    it('reads in Dutch on the Dutch site', () => {
        act(() => {
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    ['lifting', 'profile'],
                    <DashboardPage description="" title="Trainingen">
                        <WorkoutsManager />
                    </DashboardPage>,
                ),
            );
        });
        expect(linkTexts()).toEqual([]);
        expect(container.textContent).toContain('Nog geen trainingen');
    });

    it('lists the programs in Dutch on the Dutch site', () => {
        act(() => {
            root.render(
                withPageMessages(
                    Locale.Dutch,
                    ['lifting', 'profile'],
                    <DashboardPage description="" title="Programma’s">
                        <ProgramsManager />
                    </DashboardPage>,
                ),
            );
        });
        expect(linkTexts()).toEqual([]);
        expect(container.textContent).toContain('Nog geen eigen programma’s');
        expect(container.textContent).toContain('Nog geen inschrijvingen');
    });

    it('leaves the programs link to the header for custom programs and enrollments', () => {
        act(() => {
            root.render(
                <DashboardPage description="" title="Programs">
                    <ProgramsManager />
                </DashboardPage>,
            );
        });
        expect(linkTexts()).toEqual([]);
        expect(container.textContent).toContain('No your own programs yet');
        expect(container.textContent).toContain('No enrollments yet');
        expect(container.querySelector('input')).toBeNull();
        expect(container.querySelector('table')).toBeNull();
    });
});
