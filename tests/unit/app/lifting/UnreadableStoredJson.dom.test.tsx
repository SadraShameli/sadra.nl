import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const idle = { mutation: () => ({ isPending: false, mutate: vi.fn() }) };
    const loaded = (data: unknown) => ({
        query: () => ({ data, isError: false, isLoading: false }),
    });
    const program = {
        category: 'strength',
        daysPerWeek: 2,
        description: null,
        id: 'program',
        lengthWeeks: 1,
        name: 'Damaged plan',
        schedule: {},
        slug: 'damaged-plan',
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    advance: idle,
                    deleteCustom: idle,
                    listMine: loaded({
                        enrollments: [
                            {
                                currentDay: 1,
                                currentWeek: 1,
                                id: 'enrollment',
                                programId: 'program',
                                startDate: '2026-10-01',
                                status: 'active',
                            },
                        ],
                        owned: [program],
                    }),
                    listOfficial: loaded([]),
                    nextDay: loaded({ day: null }),
                    unenroll: idle,
                    updateEnrollment: idle,
                },
                routine: {
                    delete: idle,
                    list: loaded([
                        {
                            blocks: [{ exerciseSlug: 'pull-up' }],
                            id: 'good',
                            name: 'Pull day',
                        },
                        { blocks: null, id: 'bad', name: 'Leg day' },
                    ]),
                },
                workout: { start: idle },
            },
            queryClient: () => ({}),
        },
    });
});

const { ProgramsLibrary } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary');
const { RoutinesView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView');

describe('lifting pages with one unreadable stored row', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(view: ReactNode) {
        act(() => {
            root.render(view);
        });
    }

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

    it('keeps the other routines and never starts the damaged one', () => {
        render(<RoutinesView />);
        expect(container.textContent).toContain('1 exercise');
        expect(container.textContent).toContain(
            'The exercises of this routine could not be read',
        );
        expect(
            [...container.querySelectorAll('button')]
                .filter(
                    (button) => button.textContent.trim() === 'Start workout',
                )
                .map((button) => button.disabled),
        ).toEqual([false, true]);
    });

    it('lists a program whose schedule is damaged', () => {
        render(<ProgramsLibrary officialPrograms={[]} />);
        expect(container.textContent).toContain('Damaged plan');
        expect(container.textContent).toContain(
            'The schedule of this program could not be read.',
        );
        expect(container.textContent).not.toContain('0 / 0 days');
    });
});
