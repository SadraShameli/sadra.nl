import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';

const harness = vi.hoisted(() => {
    const state = { refetch: vi.fn() };
    return {
        failed: {
            query: () => ({
                data: undefined,
                error: new Error('down'),
                isError: true,
                isFetching: false,
                isLoading: false,
                isPending: false,
                refetch: state.refetch,
            }),
        },
        idle: {
            mutation: () => ({
                isPending: false,
                mutate: vi.fn(),
                variables: undefined,
            }),
        },
    };
});

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const { failed, idle } = harness;
    return trpcDoubleReact({
        procedures: {
            lifting: {
                analytics: {
                    consistency: failed,
                    e1rmTrend: failed,
                    frequencyHeatmap: failed,
                    prTimeline: failed,
                    summaryHero: failed,
                    volumePerMuscle: failed,
                },
                exercise: {
                    createCustom: idle,
                    deleteCustom: idle,
                    list: failed,
                    updateCustom: idle,
                },
                goal: {
                    create: idle,
                    delete: idle,
                    list: failed,
                    markAchieved: idle,
                    progress: failed,
                    update: idle,
                },
                measurement: { create: idle, delete: idle, list: failed },
                program: {
                    advance: idle,
                    cloneToCustom: idle,
                    deleteCustom: idle,
                    enroll: idle,
                    listMine: failed,
                    unenroll: idle,
                    updateEnrollment: idle,
                },
                routine: { delete: idle, list: failed },
                settings: { get: failed },
                workout: {
                    addExercise: idle,
                    delete: idle,
                    end: idle,
                    getActive: failed,
                    list: failed,
                    start: idle,
                    update: idle,
                },
            },
            queryClient: () => ({}),
        },
    });
});

const RANGE = {
    from: new Date('2026-07-01T00:00:00Z'),
    to: new Date('2026-09-30T00:00:00Z'),
};
const SETTINGS_NOUN = 'your unit settings';
const SAME_IN_DUTCH = 'routines';

const { AddExerciseSheet } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/AddExerciseSheet');
const { AnalyticsDashboard } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard');
const { BodyView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/BodyView');
const { ExerciseProgress } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress');
const { ExercisesBrowser } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser');
const { GoalsView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView');
const { HistoryView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView');
const { LogShell } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell');
const { ProgramDetail } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramDetail');
const { ProgramsLibrary } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary');
const { RoutinesView } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView');
const { TodayHero } =
    await import('~/app/[locale]/(dashboard)/profile/lifting/_components/TodayHero');

const PROGRAM = {
    category: 'strength',
    createdAt: RANGE.from,
    daysPerWeek: 1,
    description: null,
    id: '00000000-0000-4000-8000-000000000001',
    isOfficial: true,
    isPublic: true,
    lengthWeeks: 1,
    name: 'Winter block',
    ownerId: null,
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
                        name: '',
                    },
                ],
            },
        ],
    },
    slug: 'winter-block',
    updatedAt: RANGE.from,
} as unknown as Parameters<typeof ProgramDetail>[0]['program'];

const LOG_SETTINGS = {
    availablePlatesKg: [20],
    barWeightKg: 20,
    defaultRestSeconds: 90,
    unitDistance: 'm',
    unitWeight: 'kg',
} as unknown as Parameters<typeof LogShell>[0]['initialSettings'];

const VIEWS: readonly {
    readonly name: string;
    readonly nouns: readonly string[];
    readonly view: ReactNode;
}[] = [
    {
        name: 'analytics',
        nouns: [
            SETTINGS_NOUN,
            'your weeks in a row',
            'your training volume',
            'your training days',
        ],
        view: <AnalyticsDashboard now={RANGE.to} />,
    },
    {
        name: 'body',
        nouns: [SETTINGS_NOUN, 'measurements'],
        view: <BodyView />,
    },
    {
        name: 'exercise progress',
        nouns: [SETTINGS_NOUN, 'the 1RM trend', 'personal records'],
        view: (
            <ExerciseProgress
                initialTrend={{ exerciseId: 'exercise-1', ...RANGE }}
            />
        ),
    },
    { name: 'exercises', nouns: ['exercises'], view: <ExercisesBrowser /> },
    { name: 'goals', nouns: [SETTINGS_NOUN, 'goals'], view: <GoalsView /> },
    { name: 'history', nouns: ['workouts'], view: <HistoryView /> },
    {
        name: 'log',
        nouns: ['your active workout'],
        view: <LogShell initialSettings={LOG_SETTINGS} />,
    },
    {
        name: 'program',
        nouns: [SETTINGS_NOUN, 'your programs'],
        view: <ProgramDetail exerciseNames={{}} program={PROGRAM} />,
    },
    {
        name: 'programs',
        nouns: [SETTINGS_NOUN, 'your programs'],
        view: <ProgramsLibrary exerciseNames={{}} officialPrograms={[]} />,
    },
    {
        name: 'routines',
        nouns: ['routines'],
        view: <RoutinesView exerciseNames={{}} />,
    },
    {
        name: 'today',
        nouns: [SETTINGS_NOUN, 'your training summary', 'your active workout'],
        view: <TodayHero />,
    },
];

function alertTexts(): string[] {
    return [...document.querySelectorAll('[role="alert"]')].map(
        (alert) => alert.textContent,
    );
}

describe('a lifting view whose requests failed', () => {
    let container: HTMLDivElement;
    let root: Root;

    function button(label: string): HTMLButtonElement | undefined {
        return [...container.querySelectorAll('button')].find(
            (candidate) => candidate.textContent.trim() === label,
        );
    }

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

    it.each(VIEWS)('says so on $name', ({ nouns, view }) => {
        render(view);
        const expected = nouns.map(
            (noun) => `Could not load ${noun}.Try again`,
        );
        const texts = alertTexts();
        expect(texts).toHaveLength(expected.length);
        expect(new Set(texts)).toEqual(new Set(expected));
        expect(container.textContent).not.toMatch(
            /No (?:active workout|activity|data|goals|matching|measurements|PRs|routines|workouts)\b/,
        );
        expect(container.querySelector('[aria-busy="true"]')).toBeNull();
    });

    it.each(VIEWS)('says so in Dutch on $name', ({ nouns, view }) => {
        render(withPageMessages(Locale.Dutch, ['lifting'], view));
        const texts = alertTexts();
        expect(texts).toHaveLength(nouns.length);
        for (const text of texts) {
            expect(text).toMatch(/^Kan .+ niet laden\.Opnieuw proberen$/);
        }
        for (const noun of nouns) {
            if (noun === SAME_IN_DUTCH) continue;
            expect(texts.join(' ')).not.toContain(`Kan ${noun} niet`);
        }
    });

    it('does not offer to start a second workout', () => {
        render(<TodayHero />);
        expect(button('Start workout')).toBeUndefined();
        render(<LogShell initialSettings={LOG_SETTINGS} />);
        expect(button('Start workout')).toBeUndefined();
    });

    it('does not offer to enroll twice', () => {
        render(<ProgramDetail exerciseNames={{}} program={PROGRAM} />);
        expect(button('Enroll')?.disabled).toBe(true);
        expect(button('Copy program')?.disabled).toBe(false);
    });

    it('says so in the exercise search', () => {
        render(<AddExerciseSheet onAdd={vi.fn()} />);
        act(() => {
            button('Add exercise')?.click();
        });
        expect(alertTexts()).toEqual(['Could not load exercises.Try again']);
        expect(document.body.textContent).not.toContain(
            'No matching exercises',
        );
    });
});
