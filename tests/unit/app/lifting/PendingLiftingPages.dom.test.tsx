import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ProgramRow } from '~/lib/lifting/OfficialCatalog';

import { ExercisesManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/ExercisesManager';
import { ProgramsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/ProgramsManager';
import { WorkoutsManager } from '~/app/[locale]/(dashboard)/profile/_components/lifting/WorkoutsManager';
import { LiftingSettingsForm } from '~/app/[locale]/(dashboard)/profile/_components/LiftingSettingsForm';
import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { BodyView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/BodyView';
import { ExerciseProgress } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress';
import { ExercisesBrowser } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser';
import { GoalsView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView';
import { HistoryView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView';
import { PendingDetailHeader } from '~/app/[locale]/(dashboard)/profile/lifting/_components/LiftingDetailHeader';
import { LogShell } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell';
import {
    PENDING_SETTINGS,
    PENDING_WORKOUT,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { ProgramEnrollCard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramEnrollCard';
import { PendingScheduleTabs } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramScheduleTabs';
import { ProgramsLibrary } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary';
import { RoutinesView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView';
import { TodayHero } from '~/app/[locale]/(dashboard)/profile/lifting/_components/TodayHero';
import { WorkoutDetailView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { PendingPage } from '~/components/PendingPage';
import { TooltipProvider } from '~/components/ui/tooltip';
import { routes } from '~/lib/site/routes';

const harness = vi.hoisted(() => ({ seeds: [] as unknown[] }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const procedure = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
        query: (_input: unknown, options?: { initialData?: unknown }) => {
            harness.seeds.push(options?.initialData);
            return {
                data: undefined,
                isError: false,
                isLoading: false,
                isPending: true,
            };
        },
    };
    const procedures: unknown = new Proxy(procedure, {
        get: (target, key) =>
            key === 'mutation' || key === 'query' ? target[key] : procedures,
    });
    return trpcDoubleReact({ procedures });
});

const OFFICIAL_PROGRAM: ProgramRow = {
    category: 'strength',
    createdAt: new Date(0),
    daysPerWeek: 3,
    description: null,
    id: 'program',
    isOfficial: true,
    isPublic: true,
    lengthWeeks: 12,
    name: 'Starting Strength',
    ownerId: null,
    schedule: { weeks: [] },
    slug: 'starting-strength',
    updatedAt: new Date(0),
};

const RANGE = { from: new Date(0), to: new Date(0) };

const SCREENS: readonly {
    readonly name: string;
    readonly screen: ReactNode;
    readonly texts: readonly string[];
}[] = [
    {
        name: 'today',
        screen: <TodayHero />,
        texts: [
            'Weeks in a row',
            'Get started',
            'Start from a routine',
            'Recent records',
        ],
    },
    {
        name: 'log',
        screen: <LogShell initialSettings={PENDING_SETTINGS} />,
        texts: ['Elapsed', 'Finish', 'Weight', 'Add set', 'Add exercise'],
    },
    {
        name: 'history',
        screen: <HistoryView />,
        texts: ['Workouts', 'Any duration', 'Status'],
    },
    {
        name: 'programs',
        screen: <ProgramsLibrary officialPrograms={[OFFICIAL_PROGRAM]} />,
        texts: ['Active', 'Progress', 'Mark day done', 'Starting Strength'],
    },
    {
        name: 'an unknown program',
        screen: (
            <>
                <PendingDetailHeader
                    backLink={{
                        href: routes.lifting.programs,
                        label: 'Programs',
                    }}
                    metaWidths={['w-12']}
                />
                <ProgramEnrollCard program={undefined} />
                <PendingScheduleTabs />
            </>
        ),
        texts: ['Programs', 'Enroll', 'Copy to my programs', 'Week 1', 'Day 1'],
    },
    { name: 'routines', screen: <RoutinesView />, texts: ['Start'] },
    {
        name: 'exercises',
        screen: <ExercisesBrowser />,
        texts: ['Built-in', 'Library', 'All muscles', 'Equipment'],
    },
    {
        name: 'an exercise',
        screen: (
            <ExerciseProgress initialTrend={{ exerciseId: '', ...RANGE }} />
        ),
        texts: ['Estimated 1RM', 'Last 90 days', 'Personal records'],
    },
    {
        name: 'analytics',
        screen: <AnalyticsDashboard range={RANGE} />,
        texts: ['Most weeks in a row', 'Chest', 'Training days', 'Mon', 'Less'],
    },
    {
        name: 'body',
        screen: <BodyView />,
        texts: ['Add measurement', 'Latest weight', 'Trend', 'All units'],
    },
    {
        name: 'goals',
        screen: <GoalsView />,
        texts: ['Add goal', 'Achieved goals', 'Target calendar', 'Mo'],
    },
    {
        name: 'a workout',
        screen: <WorkoutDetailView initial={PENDING_WORKOUT} />,
        texts: ['History', 'Save as routine', 'Weight lifted', 'Reps'],
    },
    {
        name: 'workouts on the profile',
        screen: <WorkoutsManager />,
        texts: ['Workout', 'Duration', 'Status'],
    },
    {
        name: 'programs on the profile',
        screen: <ProgramsManager />,
        texts: ['Enrollments', 'Your own programs'],
    },
    {
        name: 'exercises on the profile',
        screen: <ExercisesManager />,
        texts: ['Exercise', 'All equipment'],
    },
    {
        name: 'lifting settings',
        screen: <LiftingSettingsForm initial={PENDING_SETTINGS} />,
        texts: ['Units', 'Bar and plates', 'Rest and week'],
    },
];

function held(screen: ReactNode): ReactNode {
    return (
        <QueryClientProvider client={new QueryClient()}>
            <NavigationBlockerProvider>
                <TooltipProvider>
                    <PendingPage>{screen}</PendingPage>
                </TooltipProvider>
            </NavigationBlockerProvider>
        </QueryClientProvider>
    );
}

describe('lifting pages whose data is held back', () => {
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
        vi.unstubAllGlobals();
    });

    it.each(SCREENS)(
        'shows the real screen of $name with placeholders for its values',
        ({ screen, texts }) => {
            act(() => root.render(held(screen)));
            for (const text of texts) {
                expect(container.textContent).toContain(text);
            }
            expect(
                container.querySelector('[data-slot="skeleton"]'),
            ).not.toBeNull();
            expect(container.querySelector('[data-slot="empty"]')).toBeNull();
        },
    );

    it('names no month and no day before the browser knows the date', () => {
        container.innerHTML = renderToString(held(<GoalsView />));
        const calendar = container.querySelector('[data-slot="calendar"]');
        expect(
            calendar?.querySelectorAll('[data-slot="skeleton"]').length,
        ).toBeGreaterThan(28);
        expect(calendar?.textContent).not.toMatch(/\d/);
    });

    it.each(SCREENS)(
        'renders $name on the server without a clock',
        ({ screen }) => {
            const RealDate = Date;
            const readClock = vi.fn();
            class ClocklessDate extends RealDate {
                static override now(): number {
                    readClock();
                    return 0;
                }
                constructor(...parts: unknown[]) {
                    if (parts.length === 0) readClock();
                    super(...(parts as [number]));
                }
            }
            vi.stubGlobal('Date', ClocklessDate);
            harness.seeds.length = 0;
            renderToString(held(screen));
            expect(harness.seeds.filter(Boolean)).toEqual([]);
            expect(readClock).not.toHaveBeenCalled();
        },
    );
});
