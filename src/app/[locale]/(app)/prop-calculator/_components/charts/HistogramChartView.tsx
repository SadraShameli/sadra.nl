'use client';

import { Bar, BarChart, ReferenceLine, XAxis, YAxis } from 'recharts';

import { type ChartSize } from '~/components/ChartSkeleton';
import {
    CHART_BAR_PROPS,
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { useText } from '~/lib/i18n/useText';
import { histogram } from '~/lib/prop-calculator/stats';

import { ChartEmptyState } from './ChartEmptyState';

interface HistogramChartViewProperties {
    barColor: string;
    barLabel: string;
    binCount: number;
    emptyMessage: string;
    referenceLines?: readonly HistogramReferenceLine[];
    size: ChartSize;
    values: readonly number[];
    wrapperClassName: string;
    xAxisLabel: string;
    xAxisTickFormatter: (value: number) => string;
}

interface HistogramReferenceLine {
    id: string;
    label: string;
    x: number;
}

interface HistogramRow {
    center: number;
    count: number;
}

export default function HistogramChartView({
    barColor,
    barLabel,
    binCount,
    emptyMessage,
    referenceLines = [],
    size,
    values,
    wrapperClassName,
    xAxisLabel,
    xAxisTickFormatter,
}: HistogramChartViewProperties) {
    const { t } = useText('propToolPages.chart');
    if (values.length === 0) {
        return <ChartEmptyState title={emptyMessage} />;
    }

    const bins: HistogramRow[] = histogram(values, binCount).map((b) => ({
        center: b.binCenter,
        count: b.count,
    }));

    const chartConfig: ChartConfig = {
        count: { color: barColor, label: barLabel },
    };

    return (
        <ChartContainer
            className={wrapperClassName}
            config={chartConfig}
            size={size}
        >
            <BarChart
                data={bins}
                margin={{ bottom: 28, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="center"
                    label={{
                        fontSize: 11,
                        offset: 12,
                        position: 'bottom',
                        value: xAxisLabel,
                    }}
                    tickFormatter={xAxisTickFormatter}
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    label={{
                        angle: -90,
                        fontSize: 11,
                        position: 'insideLeft',
                        value: t('axis.trials'),
                    }}
                />
                {referenceLines.map((line) => (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        key={line.id}
                        label={{
                            ...CHART_REFERENCE_LABEL_PROPS,
                            position: 'top',
                            value: line.label,
                        }}
                        x={line.x}
                    />
                ))}
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="count"
                    fill="var(--color-count)"
                    fillOpacity={0.75}
                />
            </BarChart>
        </ChartContainer>
    );
}
