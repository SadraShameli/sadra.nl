import { act, type ReactElement } from 'react';
import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { ExerciseProgress } from '~/app/[locale]/(dashboard)/profile/lifting/_components/ExerciseProgress';
import { GoalsView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView';
import { HistoryView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/HistoryView';
import { TodayHero } from '~/app/[locale]/(dashboard)/profile/lifting/_components/TodayHero';
import { CumulativeRChart } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/analytics/CumulativeRChart';
import { HistoryPanel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/HistoryPanel';
import { JournalView } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/JournalView';
import TimeLineChart from '~/components/ui/chart/time-line-chart';
import { DatePicker, DateRangePicker } from '~/components/ui/date-picker';
import { Locale } from '~/lib/i18n/Locale';
import { localeFormat } from '~/lib/i18n/LocaleFormat';

import { assessment } from './trade-checklist/assessmentFixture';

const LATE_EVENING = new Date('2026-12-22T03:30:00Z');
const NOW = new Date('2026-12-24T02:00:00Z');
const LOCAL_DAY = '21 Dec 2026';
const SERVER_DAY = '22 Dec 2026';

const harness = vi.hoisted(() => ({
    lateEvening: new Date('2026-12-22T03:30:00Z'),
    loaded: (data: unknown) => ({
        query: () => ({ data, isError: false, isLoading: false }),
    }),
    mutation: {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    },
}));

vi.mock('~/lib/trading/actions', () => ({}));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('next/navigation', () => ({
    useRouter: () => ({ replace: vi.fn() }),
    useSearchParams: () => new URLSearchParams(),
}));
vi.mock(
    '~/app/[locale]/(dashboard)/profile/lifting/_components/TrendChart',
    () => ({
        TrendChart: ({ points }: { points: { at: number }[] }) => (
            <output>
                {points
                    .map(({ at }) =>
                        localeFormat(Locale.English).date(new Date(at)),
                    )
                    .join(', ')}
            </output>
        ),
    }),
);
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../stubs/trpcDouble');
    const { volumeAnalyzer } = await import('~/lib/lifting/math/volume');
    const { lateEvening, loaded, mutation } = harness;
    const record = {
        achievedAt: lateEvening,
        exerciseId: 'bench',
        exerciseName: 'Barbell bench press',
        id: 'record',
        kind: 'e1rm',
        reps: 5,
        weightKg: 100,
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                analytics: {
                    consistency: loaded({
                        sessions: [lateEvening],
                        weekStart: 'mon',
                    }),
                    e1rmTrend: loaded([{ e1rm: 110, startedAt: lateEvening }]),
                    frequencyHeatmap: loaded([
                        { startedAt: lateEvening, tonnageKg: 1000 },
                    ]),
                    prTimeline: loaded([record]),
                    summaryHero: loaded({
                        lastWorkout: null,
                        recentPrs: [record],
                        sessions: [lateEvening],
                        weekStart: 'mon',
                    }),
                    volumePerMuscle: loaded({
                        setsPerMuscle: volumeAnalyzer.setsPerMuscle([]),
                        tonnageKg: 0,
                    }),
                },
                goal: {
                    create: mutation,
                    delete: mutation,
                    list: loaded([
                        {
                            achievedAt: lateEvening,
                            createdAt: lateEvening,
                            exerciseId: null,
                            exerciseName: null,
                            exerciseSlug: null,
                            id: 'achieved',
                            kind: 'bodyweight',
                            status: 'achieved',
                            targetDate: null,
                            targetValue: 80,
                        },
                        {
                            achievedAt: null,
                            createdAt: lateEvening,
                            exerciseId: null,
                            exerciseName: null,
                            exerciseSlug: null,
                            id: 'active',
                            kind: 'bodyweight',
                            status: 'active',
                            targetDate: '2026-12-24',
                            targetValue: 80,
                        },
                    ]),
                    markAchieved: mutation,
                    progress: loaded({ bodyweight: null, exercises: [] }),
                    update: mutation,
                },
                routine: { list: loaded([]) },
                settings: {
                    get: loaded({ unitWeight: 'kg', weekStart: 'mon' }),
                },
                workout: {
                    delete: mutation,
                    getActive: loaded(null),
                    list: loaded([
                        {
                            endedAt: lateEvening,
                            id: 'workout',
                            name: 'Leg day',
                            recordCount: 0,
                            setCount: 1,
                            startedAt: lateEvening,
                            volumeKg: 100,
                        },
                    ]),
                    start: mutation,
                },
            },
            queryClient: () => ({}),
        },
    });
});

const ROW = assessment({ createdAt: LATE_EVENING });

const PAGES: readonly [string, () => ReactElement][] = [
    ['lifting analytics', () => <AnalyticsDashboard now={NOW} />],
    ['lifting goals', () => <GoalsView />],
    ['the list of workouts', () => <HistoryView />],
    ['recent records', () => <TodayHero />],
    [
        'exercise progress',
        () => (
            <ExerciseProgress
                initialTrend={{ exerciseId: 'bench', from: NOW, to: NOW }}
            />
        ),
    ],
    [
        'recent assessments',
        () => (
            <HistoryPanel
                history={[ROW]}
                isDeletePending={false}
                onDelete={vi.fn()}
                onDeleteAll={vi.fn()}
                onSelect={vi.fn()}
                total={1}
            />
        ),
    ],
    [
        'the running result of the trades',
        () => <CumulativeRChart assessments={[{ ...ROW, outcomeR: 1 }]} />,
    ],
    [
        'a chart of measurements',
        () => (
            <TimeLineChart
                label="Weight"
                points={[
                    { at: LATE_EVENING.getTime(), value: 80 },
                    { at: NOW.getTime(), value: 81 },
                ]}
                tickTextOf={() => String}
                valueText={String}
            />
        ),
    ],
    ['the journal', () => <JournalView history={[ROW]} plans={[]} />],
    [
        'a date field that starts today',
        () => <DatePicker onChange={vi.fn()} value={new Date()} />,
    ],
    [
        'a date range field',
        () => (
            <DateRangePicker
                onChange={vi.fn()}
                value={{ from: LATE_EVENING, to: LATE_EVENING }}
            />
        ),
    ],
];

describe('server-rendered pages in another time zone and language', () => {
    let container: HTMLDivElement;
    let root: null | Root = null;
    let reported: unknown[];

    function hydrateInNewYork(render: () => ReactElement) {
        vi.stubEnv('TZ', 'UTC');
        container.innerHTML = renderToString(render());
        vi.stubEnv('TZ', 'America/New_York');
        act(() => {
            root = hydrateRoot(container, render(), {
                onRecoverableError: (error) => {
                    reported.push(error);
                },
            });
        });
    }

    beforeEach(() => {
        reported = [];
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
        vi.spyOn(console, 'error').mockImplementation((...details) => {
            reported.push(details);
        });
        container = document.createElement('div');
        document.body.append(container);
    });

    afterEach(() => {
        act(() => {
            root?.unmount();
        });
        root = null;
        document.body.replaceChildren();
        vi.restoreAllMocks();
        vi.useRealTimers();
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
    });

    it.each(PAGES)('hydrates %s without a mismatch', (_name, render) => {
        hydrateInNewYork(render);
        expect(reported).toEqual([]);
        expect(container.getHTML()).not.toContain(SERVER_DAY);
    });

    it('shows the day of the reader once the page runs in the browser', () => {
        hydrateInNewYork(() => (
            <ExerciseProgress
                initialTrend={{ exerciseId: 'bench', from: NOW, to: NOW }}
            />
        ));
        expect(container.querySelector('output')?.textContent).toBe(LOCAL_DAY);
        expect(container.querySelector('tbody')?.textContent).toContain(
            LOCAL_DAY,
        );
    });

    it('writes the calendar days the same way in every browser language', () => {
        const spoken = vi
            .spyOn(Date.prototype, 'toLocaleDateString')
            .mockReturnValueOnce('12/1/2026')
            .mockReturnValue('1-12-2026');
        hydrateInNewYork(() => <GoalsView />);
        expect(spoken).not.toHaveBeenCalled();
        expect(
            container.querySelector('button[data-day="2026-12-23"]'),
        ).not.toBeNull();
    });
});
