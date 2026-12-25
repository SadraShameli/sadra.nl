import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnalyticsDashboard } from '~/app/[locale]/(dashboard)/profile/lifting/_components/AnalyticsDashboard';
import { Locale } from '~/lib/i18n/Locale';

import { withPageMessages } from '../../../stubs/withMessages';

const NOW = new Date('2026-12-24T12:00:00');

const harness = vi.hoisted(() => ({
    setsPerMuscle: {
        abs: 90,
        back: 0,
        biceps: 0,
        calves: 45,
        chest: 180,
        forearms: 0,
        glutes: 0,
        hamstrings: 0,
        lats: 0,
        quads: 0,
        shoulders: 0,
        traps: 0,
        triceps: 0,
    },
    weekStart: 'mon',
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('~/trpc/react', async () => {
    const { trpcDoubleReact } = await import('../../../stubs/trpcDouble');
    const loaded = (data: unknown) => ({
        query: () => ({ data, isError: false, isLoading: false }),
    });
    return trpcDoubleReact({
        procedures: {
            lifting: {
                analytics: {
                    consistency: loaded({
                        sessions: [new Date('2026-12-16T12:00:00')],
                        weekStart: 'mon',
                    }),
                    frequencyHeatmap: loaded([
                        {
                            startedAt: new Date('2026-12-16T12:00:00'),
                            tonnageKg: 1000,
                        },
                    ]),
                    volumePerMuscle: loaded({
                        setsPerMuscle: harness.setsPerMuscle,
                        tonnageKg: 1000,
                    }),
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

const VIEW = <AnalyticsDashboard now={NOW} />;

describe('lifting analytics', () => {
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

    it.each([
        { labels: ['Mon', '', 'Wed', '', 'Fri', '', ''], weekStart: 'mon' },
        { labels: ['', 'Mon', '', 'Wed', '', 'Fri', ''], weekStart: 'sun' },
    ])(
        'writes the names of the days on their own rows in a week from $weekStart',
        ({ labels, weekStart }) => {
            harness.weekStart = weekStart;
            render(VIEW);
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

    it('writes the heatmap in Dutch on the Dutch site', () => {
        render(withPageMessages(Locale.Dutch, ['lifting'], VIEW));
        expect(
            rowsOf('[data-slot="heatmap-weekday"]').map(
                (label) => label.textContent,
            ),
        ).toEqual(['Ma', '', 'Wo', '', 'Vr', '', '']);
        expect(container.textContent).toContain('Minder');
    });

    it('names the months above the heatmap and gives empty days a line', () => {
        render(VIEW);
        expect(
            rowsOf('[data-slot="heatmap-month"]').map(
                (month) => month.textContent,
            ),
        ).toContain('1 Dec');
        expect(rowsOf('[data-date="2026-12-17"]')[0]?.className).toContain(
            'border-line-hover',
        );
        expect(rowsOf('[data-slot="heatmap-step"]')[0]?.className).toContain(
            'border-line-hover',
        );
    });

    it('tells the value of a day when it is tapped', () => {
        render(VIEW);
        act(() => {
            rowsOf('[data-date="2026-12-16"]')[0]?.click();
        });
        expect(document.body.textContent).toContain('16 Dec 2026');
    });

    it('calls a day without training a rest day', () => {
        render(VIEW);
        act(() => {
            rowsOf('[data-date="2026-12-17"]')[0]?.click();
        });
        expect(document.body.textContent).toContain('17 Dec 2026, rest day');
    });

    it('scales the bars per muscle to the most trained one, most first', () => {
        render(VIEW);
        const bars = rowsOf('li:has([role="progressbar"])');
        expect(bars.slice(0, 3).map((bar) => bar.textContent)).toEqual([
            'Chest14',
            'Abs7',
            'Calves3.5',
        ]);
        expect(
            rowsOf('[role="progressbar"]')
                .slice(0, 3)
                .map((bar) => bar.getAttribute('aria-valuenow')),
        ).toEqual(['100', '50', '25']);
    });
});
