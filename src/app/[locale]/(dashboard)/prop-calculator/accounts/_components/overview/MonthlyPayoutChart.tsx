'use client';

import { ChartColumn } from 'lucide-react';
import { Bar, BarChart, ReferenceLine, XAxis, YAxis } from 'recharts';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import {
    CHART_BAR_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type StatementChartPoint } from './overviewModel';

export function MonthlyPayoutChart({
    points,
    targetDollars,
}: {
    readonly points: readonly StatementChartPoint[];
    readonly targetDollars: null | number;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    if (isPending) return <ChartSkeleton size={ChartSize.Tall} />;
    const config: ChartConfig = {
        payouts: { color: 'var(--chart-1)', label: t('columns.payouts') },
        spend: { color: 'var(--chart-3)', label: t('columns.spend') },
    };
    if (points.length === 0) {
        return (
            <EmptyState
                icon={ChartColumn}
                size={EmptyStateSize.Compact}
                title={t('statement.chart.emptyTitle')}
            />
        );
    }
    return (
        <ChartContainer
            className="app-prop-accounts__monthly-payout-chart"
            config={config}
            size={ChartSize.Tall}
        >
            <BarChart
                data={[...points]}
                margin={{ bottom: 20, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="month"
                    tickFormatter={(value: string) => format.month(value)}
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={(value: number) =>
                        format.compactCurrency(value)
                    }
                />
                {targetDollars !== null && (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        label={t('statement.chart.target')}
                        y={targetDollars}
                    />
                )}
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="spend"
                    fill="var(--chart-3)"
                />
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="payouts"
                    fill="var(--chart-1)"
                />
            </BarChart>
        </ChartContainer>
    );
}
