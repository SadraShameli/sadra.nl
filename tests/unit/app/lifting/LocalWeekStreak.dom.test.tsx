import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { TodayHero } from '~/app/[locale]/(dashboard)/profile/lifting/_components/TodayHero';

const harness = vi.hoisted(() => ({
    sessions: [] as Date[],
    weekStart: 'mon',
}));

vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const training = () => ({
        lastWorkout: null,
        recentPrs: [],
        sessions: harness.sessions,
        weekStart: harness.weekStart,
    });
    const loaded = (data: unknown) => ({
        query: () => ({ data, isError: false, isLoading: false }),
    });
    const loadedTraining = {
        query: () => ({ data: training(), isError: false, isLoading: false }),
    };
    return trpcDoubleReact({
        procedures: {
            lifting: {
                analytics: {
                    consistency: loadedTraining,
                    frequencyHeatmap: loaded([]),
                    summaryHero: loadedTraining,
                    volumePerMuscle: loaded({
                        setsPerMuscle: {},
                        tonnageKg: 0,
                    }),
                },
                settings: { get: loaded({ unitWeight: 'kg' }) },
                workout: {
                    getActive: loaded(null),
                    start: {
                        mutation: () => ({ isPending: false, mutate: vi.fn() }),
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const RANGE = { from: new Date(2026, 4, 1), to: new Date(2026, 4, 2) };

function at(iso: string): Date {
    return new Date(iso);
}

describe('weekly streaks in the time zone of the lifter', () => {
    let container: HTMLDivElement;
    let root: Root;

    function textOf(node: ReactNode): string {
        act(() => root.render(node));
        return container.textContent;
    }

    beforeEach(() => {
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.stubEnv('TZ', 'Europe/Amsterdam');
        harness.weekStart = 'mon';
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

    it('counts Sunday 23:30 and Monday 00:30 as two weeks', () => {
        vi.setSystemTime(at('2026-06-03T12:00:00+02:00'));
        harness.sessions = [
            at('2026-06-01T00:30:00+02:00'),
            at('2026-05-31T23:30:00+02:00'),
        ];
        const today = textOf(<TodayHero />);
        expect(today).toContain('Weeks in a row2 weeks');
        expect(today).toContain('Workouts this week1');
        const analytics = textOf(<AnalyticsDashboard range={RANGE} />);
        expect(analytics).toContain('Weeks in a row2 weeks');
        expect(analytics).toContain('Most weeks in a row2 weeks');
        expect(analytics).toContain('Workouts per week0.5');
    });

    it('puts both in one week when the lifter starts the week on Sunday', () => {
        vi.setSystemTime(at('2026-06-03T12:00:00+02:00'));
        harness.weekStart = 'sun';
        harness.sessions = [
            at('2026-06-01T00:30:00+02:00'),
            at('2026-05-31T23:30:00+02:00'),
        ];
        const today = textOf(<TodayHero />);
        expect(today).toContain('Weeks in a row1 week');
        expect(today).toContain('Workouts this week2');
    });

    it.each([
        [
            'to summer time',
            '2026-04-01T12:00:00+02:00',
            [
                '2026-03-30T00:30:00+02:00',
                '2026-03-23T00:30:00+01:00',
                '2026-03-22T23:30:00+01:00',
            ],
        ],
        [
            'from summer time',
            '2026-10-28T12:00:00+01:00',
            [
                '2026-10-26T00:30:00+01:00',
                '2026-10-19T00:30:00+02:00',
                '2026-10-18T23:30:00+02:00',
            ],
        ],
    ])('keeps the streak over the change %s', (_change, now, sessions) => {
        vi.setSystemTime(at(now));
        harness.sessions = sessions.map(at);
        expect(textOf(<TodayHero />)).toContain('Weeks in a row3 weeks');
        expect(textOf(<AnalyticsDashboard range={RANGE} />)).toContain(
            'Most weeks in a row3 weeks',
        );
    });

    it('leaves the count open in the server markup, which has another time zone', () => {
        harness.sessions = [new Date()];
        expect(renderToString(<TodayHero />)).not.toContain(' wk');
        expect(
            renderToString(<AnalyticsDashboard range={RANGE} />),
        ).not.toContain(' wk');
    });
});
