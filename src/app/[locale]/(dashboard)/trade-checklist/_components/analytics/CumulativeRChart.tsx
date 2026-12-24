'use client';

import { ChartLine } from 'lucide-react';
import { useMemo } from 'react';
import { Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import {
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { EmptyState } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import {
    cumulativeRSeries,
    type LightAssessment,
} from '~/lib/trading/analytics';

export function CumulativeRChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const chartConfig: ChartConfig = {
        cumR: { color: 'var(--chart-1)', label: t('analytics.cumulativeR') },
    };
    const data = useMemo(() => cumulativeRSeries(assessments), [assessments]);

    if (isPending) return <ChartSkeleton />;

    return data.length === 0 ? (
        <EmptyState
            description={t('analytics.cumulativeEmptyDescription')}
            icon={ChartLine}
            title={t('analytics.cumulativeEmptyTitle')}
        />
    ) : (
        <ChartContainer
            className="app-trade-checklist__cumulative-chart"
            config={chartConfig}
        >
            <LineChart
                data={data}
                margin={{ bottom: 24, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="date"
                    tickFormatter={(v: string) => format.date(v)}
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={(v: number) => `${format.decimal(v, 1, 1)}R`}
                />
                <ReferenceLine
                    {...CHART_REFERENCE_LINE_PROPS}
                    stroke="var(--muted-foreground)"
                    y={0}
                />
                <Line
                    dataKey="cumR"
                    dot={false}
                    isAnimationActive={false}
                    stroke="var(--color-cumR)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
            </LineChart>
        </ChartContainer>
    );
}
