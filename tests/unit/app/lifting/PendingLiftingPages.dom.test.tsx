import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ProgramRow } from '~/lib/lifting/OfficialCatalog';

import { LiftingSettingsForm } from '~/app/[locale]/(dashboard)/profile/_components/LiftingSettingsForm';
import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { BodyView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/BodyView';
import { ExerciseProgress } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress';
import { ExercisesBrowser } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExercisesBrowser';
import { GoalsView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView';
import { HistoryView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView';
import { LogShell } from '~/app/[locale]/(dashboard)/profile/lifting/_components/log/LogShell';
import {
    PENDING_SETTINGS,
    PENDING_WORKOUT,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/pendingRecords';
import { PendingProgram } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/PendingProgram';
import { ProgramDetail } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramDetail';
import { ProgramEditor } from '~/app/[locale]/(dashboard)/profile/lifting/_components/programs/ProgramEditor';
import { ProgramsLibrary } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ProgramsLibrary';
import { RoutinesView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/RoutinesView';
import { TodayHero } from '~/app/[locale]/(dashboard)/profile/lifting/_components/TodayHero';
import { WorkoutDetailView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/WorkoutDetail';
import { NavigationBlockerProvider } from '~/components/NavigationBlocker';
import { PendingPage } from '~/components/PendingPage';
import { TooltipProvider } from '~/components/ui/tooltip';
import { EMPTY_PROGRAM_DRAFT } from '~/lib/lifting/programs/ProgramDraft';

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
    schedule: {
        weeks: [65, 70].map((percent) => ({
            days: [
                {
                    blocks: [
                        {
                            exerciseSlug: 'overhead-press',
                            kind: 'straight',
                            pct1rm: percent,
                            reps: 5,
                            sets: 3,
                        },
                    ],
                    name: 'Press',
                },
            ],
        })),
    },
    slug: 'starting-strength',
    updatedAt: new Date(0),
};

const RANGE = { from: new Date(0), to: new Date(0) };

const SCREENS: readonly {
    readonly isWithoutValues?: boolean;
    readonly name: string;
    readonly screen: ReactNode;
    readonly texts: readonly string[];
}[] = [
    {
        name: 'today',
        screen: <TodayHero />,
        texts: [
            'Weeks in a row',
            'Choose a program',
            'Start from a routine',
            'Recent records',
        ],
    },
    {
        name: 'log',
        screen: <LogShell initialSettings={PENDING_SETTINGS} />,
        texts: ['Finish', 'Weight (kg)', 'Add set', 'Add exercise'],
    },
    {
        name: 'history',
        screen: <HistoryView />,
        texts: ['Workout', 'Any duration', 'Weight lifted'],
    },
    {
        name: 'programs',
        screen: (
            <ProgramsLibrary
                exerciseNames={{}}
                officialPrograms={[OFFICIAL_PROGRAM]}
            />
        ),
        texts: [
            'Active program',
            'Progress',
            'Mark day done',
            'Starting Strength',
        ],
    },
    {
        name: 'an unknown program',
        screen: <PendingProgram />,
        texts: ['Programs', 'Delete', 'Edit'],
    },
    {
        name: 'a program',
        screen: <ProgramDetail exerciseNames={{}} program={OFFICIAL_PROGRAM} />,
        texts: ['Starting Strength', 'Your 1RM (kg)', 'Enroll', 'Day 1: Press'],
    },
    {
        isWithoutValues: true,
        name: 'the program editor',
        screen: <ProgramEditor draft={EMPTY_PROGRAM_DRAFT} />,
        texts: ['Details', 'Every week the same', 'Day 1', 'Add program'],
    },
    {
        name: 'routines',
        screen: <RoutinesView exerciseNames={{}} />,
        texts: ['Start'],
    },
    {
        name: 'exercises',
        screen: <ExercisesBrowser />,
        texts: ['Library', 'All muscles', 'Equipment'],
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
        screen: <AnalyticsDashboard now={RANGE.to} />,
        texts: [
            'Weeks in a row',
            '90 days',
            'Weight lifted per week',
            'Mon',
            'Less',
        ],
    },
    {
        name: 'body',
        screen: <BodyView />,
        texts: ['Latest weight', 'Trend', 'Measurements', 'Value'],
    },
    {
        name: 'goals',
        screen: <GoalsView />,
        texts: [
            'Achievement rate',
            'All goals',
            'The target dates of your goals.',
            'Mon',
        ],
    },
    {
        name: 'a workout',
        screen: <WorkoutDetailView initial={PENDING_WORKOUT} />,
        texts: ['History', 'Save as routine', 'Weight lifted', 'Result'],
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
        ({ isWithoutValues = false, screen, texts }) => {
            act(() => root.render(held(screen)));
            for (const text of texts) {
                expect(container.textContent).toContain(text);
            }
            expect(
                container.querySelector('[data-slot="skeleton"]') !== null,
            ).toBe(!isWithoutValues);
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
