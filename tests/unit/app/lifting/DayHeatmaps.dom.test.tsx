import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { GoalsView } from '~/app/[locale]/(dashboard)/profile/lifting/_components/GoalsView';
import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';

const NOW = new Date('2026-12-24T12:00:00');

const harness = vi.hoisted(() => ({
    areGoalsLoading: false,
    weekStart: 'mon',
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const mutation = {
        mutation: () => ({ isPending: false, mutate: vi.fn() }),
    };
    const loaded = (data: unknown) => ({
        query: () => ({ data, isError: false, isLoading: false }),
    });
    return trpcDoubleReact({
        procedures: {
            lifting: {
                analytics: {
                    consistency: loaded(undefined),
                    frequencyHeatmap: loaded([
                        {
                            startedAt: new Date('2026-12-16T12:00:00'),
                            tonnageKg: 1000,
                        },
                    ]),
                    volumePerMuscle: loaded(undefined),
                },
                goal: {
                    create: mutation,
                    delete: mutation,
                    list: {
                        query: () => ({
                            data: harness.areGoalsLoading
                                ? undefined
                                : [
                                      {
                                          achievedAt: new Date(
                                              '2026-12-16T12:00:00',
                                          ),
                                          createdAt: new Date(
                                              '2026-12-01T12:00:00',
                                          ),
                                          exerciseId: null,
                                          exerciseName: null,
                                          exerciseSlug: null,
                                          id: 'goal',
                                          kind: 'bodyweight',
                                          status: 'achieved',
                                          targetDate: null,
                                          targetValue: 80,
                                      },
                                  ],
                            isError: false,
                            isPending: harness.areGoalsLoading,
                        }),
                    },
                    markAchieved: mutation,
                    update: mutation,
                },
                settings: {
                    get: {
                        query: () => ({
                            data: {
                                unitWeight: 'kg',
                                weekStart: harness.weekStart,
                            },
                        }),
                    },
                },
            },
            queryClient: () => ({}),
        },
    });
});

const VIEWS: readonly [string, () => ReactNode][] = [
    [
        'training frequency',
        () => (
            <AnalyticsDashboard
                range={{ from: new Date('2026-10-01T12:00:00'), to: NOW }}
            />
        ),
    ],
    ['achievements', () => <GoalsView />],
];

describe('day heatmaps', () => {
    let container: HTMLDivElement;
    let root: Root;

    function render(node: ReactNode) {
        act(() => {
            root.render(node);
        });
    }

    function rowsOf(selector: string): HTMLElement[] {
        return [...container.querySelectorAll<HTMLElement>(selector)];
    }

    beforeEach(() => {
        harness.areGoalsLoading = false;
        harness.weekStart = 'mon';
        vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
        vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
        container = document.createElement('div');
        document.body.append(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => {
            root.unmount();
        });
        document.body.replaceChildren();
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it.each(
        VIEWS.flatMap(([name, view]) => [
            {
                labels: ['Mon', '', 'Wed', '', 'Fri', '', ''],
                name,
                view,
                weekStart: 'mon',
            },
            {
                labels: ['', 'Mon', '', 'Wed', '', 'Fri', ''],
                name,
                view,
                weekStart: 'sun',
            },
        ]),
    )(
        'writes the names of the days of $name on their own rows in a week from $weekStart',
        ({ labels, view, weekStart }) => {
            harness.weekStart = weekStart;
            render(view());
            expect(
                rowsOf('[data-slot="heatmap-weekday"]').map(
                    (label) => label.textContent,
                ),
            ).toEqual(labels);
            const week = rowsOf(
                ':has(> [data-date="2026-12-16"]) > .aspect-square',
            ).map((day) => day.dataset.date);
            expect(labels[week.indexOf('2026-12-16')]).toBe('Wed');
        },
    );

    it.each(VIEWS)(
        'writes the %s in Dutch on the Dutch site',
        (_name, view) => {
            render(withPageMessages(Locale.Dutch, ['lifting'], view()));
            expect(
                rowsOf('[data-slot="heatmap-weekday"]').map(
                    (label) => label.textContent,
                ),
            ).toEqual(['Ma', '', 'Wo', '', 'Vr', '', '']);
            expect(container.textContent).toContain('Minder');
        },
    );

    it.each(VIEWS)(
        'names the months above the %s and gives empty days a line',
        (_name, view) => {
            render(view());
            expect(
                rowsOf('[data-slot="heatmap-month"]').map(
                    (month) => month.textContent,
                ),
            ).toContain('1 Dec');
            expect(rowsOf('[data-date="2026-12-17"]')[0]?.className).toContain(
                'border-line-hover',
            );
            expect(
                rowsOf('[data-slot="heatmap-step"]')[0]?.className,
            ).toContain('border-line-hover');
        },
    );

    it('tells the value of a day when it is tapped', () => {
        render(VIEWS[0]?.[1]());
        act(() => {
            rowsOf('[data-date="2026-12-16"]')[0]?.click();
        });
        expect(document.body.textContent).toContain('16 Dec 2026');
    });

    it('shows a placeholder, not an empty state, while the goals load', () => {
        harness.areGoalsLoading = true;
        render(<GoalsView />);
        expect(container.textContent).not.toContain('No achievements yet');
    });
});
