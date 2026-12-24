'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';

import {
    WIN_RATE_CHART_TOP_MARGIN,
    WinRateBarLabels,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/analytics/WinRateBarLabels';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import {
    CHART_BAR_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { EmptyState } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { dayOfWeekStats, type LightAssessment } from '~/lib/trading/analytics';

export function DayOfWeekChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const chartConfig: ChartConfig = {
        winRate: { color: 'var(--chart-1)', label: t('shared.winRate') },
    };
    const data = useMemo(
        () =>
            dayOfWeekStats(assessments).map((day) => ({
                ...day,
                label: format.weekday(day.dow),
            })),
        [assessments, format],
    );

    if (isPending) return <ChartSkeleton size={ChartSize.Compact} />;

    return data.some((d) => d.count > 0) ? (
        <ChartContainer
            className="app-trade-checklist__day-of-week-chart"
            config={chartConfig}
            size={ChartSize.Compact}
        >
            <BarChart
                data={data}
                margin={{
                    bottom: 24,
                    left: 0,
                    right: 12,
                    top: WIN_RATE_CHART_TOP_MARGIN,
                }}
            >
                <XAxis {...CHART_X_AXIS_PROPS} dataKey="label" />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    domain={[0, 1]}
                    tickFormatter={(v: number) => format.percent(v, 0)}
                />
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="winRate"
                    fill="var(--color-winRate)"
                >
                    <WinRateBarLabels />
                </Bar>
            </BarChart>
        </ChartContainer>
    ) : (
        <EmptyState
            description={t('calendar.dayOfWeekEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.noOutcomesYet')}
        />
    );
}
