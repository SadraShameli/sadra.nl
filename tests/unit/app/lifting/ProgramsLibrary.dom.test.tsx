import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
    chooseRowAction,
    clickRowAction,
    confirmRowAction,
    openRowActions,
    rowActionItem,
    rowActionLabels,
} from '../../components/rowActionsMenu';

const ENROLLMENT_ID = '00000000-0000-4000-8000-000000000051';
const PROGRAM_ID = '00000000-0000-4000-8000-000000000052';
const PROGRAM_NAME = 'Two day plan';
const PROGRAM_HREF = '/profile/lifting/programs/two-day-plan';

const harness = vi.hoisted(() => ({
    advanced: [] as unknown[],
    deleted: [] as unknown[],
    enrollments: [] as unknown[],
    listMineInvalidate: vi.fn(() => Promise.resolve()),
    mutation:
        (sink: unknown[], answer?: unknown) =>
        (options?: { onSuccess?: (data: unknown) => unknown }) => ({
            isPending: false,
            mutate: (input: unknown) => {
                sink.push(input);
                void options?.onSuccess?.(answer);
            },
        }),
    unenrolled: [] as unknown[],
    updated: [] as unknown[],
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { mutation } = harness;
    const program = {
        category: 'strength',
        daysPerWeek: 2,
        description: null,
        id: PROGRAM_ID,
        isOfficial: false,
        lengthWeeks: 1,
        name: PROGRAM_NAME,
        ownerId: 'lifter',
        schedule: {
            weeks: [
                {
                    days: [
                        {
                            blocks: [
                                {
                                    exerciseSlug: 'pull-up',
                                    kind: 'straight',
                                    reps: 5,
                                    sets: 3,
                                },
                            ],
                            name: 'Upper',
                        },
                        {
                            blocks: [
                                {
                                    exerciseSlug: 'leg-press',
                                    kind: 'straight',
                                    reps: 8,
                                    sets: 3,
                                },
                            ],
                            name: 'Lower',
                        },
                    ],
                },
            ],
        },
        slug: 'two-day-plan',
    };

    return trpcDoubleReact({
        procedures: {
            lifting: {
                program: {
                    advance: {
                        mutation: mutation(harness.advanced, {
                            status: 'active',
                        }),
                    },
                    deleteCustom: {
                        mutation: mutation(harness.deleted),
                    },
                    listMine: {
                        query: () => ({
                            data: {
                                enrollments: harness.enrollments,
                                owned: [program],
                            },
                            isLoading: false,
                        }),
                    },
                    unenroll: {
                        mutation: mutation(harness.unenrolled),
                    },
                    updateEnrollment: {
                        mutation: mutation(harness.updated),
                    },
                },
                settings: {
                    get: { query: () => ({ data: { unitWeight: 'kg' } }) },
                },
            },
            queryClient: () => ({
                lifting: {
                    program: {
                        listMine: {
                            invalidate: harness.listMineInvalidate,
                        },
                    },
                },
            }),
        },
    });
});

const ACTIVE = {
    currentDay: 1,
    currentWeek: 1,
    id: ENROLLMENT_ID,
    oneRepMaxes: {},
    programId: PROGRAM_ID,
    startDate: '2026-05-31',
    status: 'active',
};

const { ProgramsLibrary } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary');

describe('ProgramsLibrary active enrollment', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        harness.advanced.length = 0;
        harness.deleted.length = 0;
        harness.enrollments = [ACTIVE];
        harness.listMineInvalidate.mockClear();
        harness.unenrolled.length = 0;
        harness.updated.length = 0;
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

    it('marks the day of the active program done', () => {
        act(() => {
            root.render(
                <ProgramsLibrary exerciseNames={{}} officialPrograms={[]} />,
            );
        });
        const button = [...container.querySelectorAll('button')].find(
            (candidate) => candidate.textContent.includes('Mark day done'),
        );
        act(() => button?.click());
        expect(harness.advanced).toEqual([{ id: ENROLLMENT_ID }]);
        expect(harness.listMineInvalidate).toHaveBeenCalledOnce();
        expect(container.textContent).toContain('Day 1: Upper');
        expect(container.textContent).toContain('3 × 5');
    });

    it('opens each program through its name', () => {
        act(() => {
            root.render(
                <ProgramsLibrary exerciseNames={{}} officialPrograms={[]} />,
            );
        });
        const links = [
            ...container.querySelectorAll<HTMLAnchorElement>(':scope h3 a'),
        ];
        expect(
            links.map((link) => [link.textContent, link.getAttribute('href')]),
        ).toEqual([
            [PROGRAM_NAME, PROGRAM_HREF],
            [PROGRAM_NAME, PROGRAM_HREF],
        ]);
    });

    it('pauses and unenrolls the active program from its card menu, confirming the unenroll first', () => {
        act(() => {
            root.render(
                <ProgramsLibrary exerciseNames={{}} officialPrograms={[]} />,
            );
        });
        openRowActions(PROGRAM_NAME, 0);
        expect(rowActionLabels()).toEqual(['Pause', 'Unenroll']);
        clickRowAction('Pause');
        expect(harness.updated).toEqual([
            { id: ENROLLMENT_ID, status: 'paused' },
        ]);
        chooseRowAction(PROGRAM_NAME, 'Unenroll', 0);
        expect(harness.unenrolled).toEqual([]);
        confirmRowAction('Unenroll');
        expect(harness.unenrolled).toEqual([{ id: ENROLLMENT_ID }]);
    });

    it('shows where a paused program stopped, resumes it and names it before unenrolling', () => {
        harness.enrollments = [{ ...ACTIVE, currentDay: 2, status: 'paused' }];
        act(() => {
            root.render(
                <ProgramsLibrary exerciseNames={{}} officialPrograms={[]} />,
            );
        });
        expect(container.textContent).toContain('Paused');
        expect(container.textContent).toContain(
            'Week 1 of 1, day 2 · Started on 31 May 2026',
        );
        openRowActions(PROGRAM_NAME, 0);
        expect(rowActionLabels()).toEqual([
            'Resume',
            'Unenroll',
            'Edit',
            'Delete',
        ]);
        clickRowAction('Resume');
        expect(harness.updated).toEqual([
            { id: ENROLLMENT_ID, status: 'active' },
        ]);
        chooseRowAction(PROGRAM_NAME, 'Unenroll', 0);
        expect(harness.unenrolled).toEqual([]);
        expect(document.body.textContent).toContain(
            `Unenroll from “${PROGRAM_NAME}”?`,
        );
        confirmRowAction('Unenroll');
        expect(harness.unenrolled).toEqual([{ id: ENROLLMENT_ID }]);
    });

    it.each(['Europe/Amsterdam', 'America/New_York'])(
        'shows the stored start day in %s',
        (zone) => {
            vi.stubEnv('TZ', zone);
            act(() => {
                root.render(
                    <ProgramsLibrary
                        exerciseNames={{}}
                        officialPrograms={[]}
                    />,
                );
            });
            expect(container.textContent).toContain('Started on 31 May 2026');
            vi.unstubAllEnvs();
        },
    );

    it('deletes a custom program from its card menu, confirming the delete first', () => {
        act(() => {
            root.render(
                <ProgramsLibrary exerciseNames={{}} officialPrograms={[]} />,
            );
        });
        openRowActions(PROGRAM_NAME, 1);
        expect(rowActionLabels()).toEqual(['Edit', 'Delete']);
        expect(rowActionItem('Edit').getAttribute('href')).toBe(
            `${PROGRAM_HREF}/edit`,
        );
        clickRowAction('Delete');
        expect(harness.deleted).toEqual([]);
        confirmRowAction('Delete');
        expect(harness.deleted).toEqual([{ id: PROGRAM_ID }]);
    });
});
