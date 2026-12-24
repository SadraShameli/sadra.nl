'use client';

import { Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import {
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';
import { median } from '~/lib/prop-calculator/stats';

import { ChartEmptyState } from './ChartEmptyState';
import { type SampledPathChartRow } from './types';

interface Properties {
    result: SimOutputs;
}

export default function EquityCurveChartView({ result }: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        median: { color: 'var(--chart-1)', label: t('series.medianPath') },
        sample: { color: 'var(--chart-2)', label: t('series.samplePath') },
    };
    if (result.sampleEquityCurves.length === 0) {
        return <ChartEmptyState title={t('empty.noData')} />;
    }

    const data = buildChartData(result.sampleEquityCurves);
    const targetLine = result.accountSize + result.profitTarget;
    const drawdownLine = result.initialThreshold;
    const pathCount = result.sampleEquityCurves.length;

    return (
        <ChartContainer
            className="app-prop-calculator__equity-curve-chart"
            config={chartConfig}
            size={ChartSize.Tall}
        >
            <LineChart
                data={data}
                margin={{ bottom: 28, left: 0, right: 12, top: 10 }}
            >
                <XAxis
                    {...CHART_X_AXIS_PROPS}
                    dataKey="day"
                    label={{
                        fontSize: 11,
                        offset: 12,
                        position: 'bottom',
                        value: t('axis.tradingDay'),
                    }}
                />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    domain={['auto', 'auto']}
                    tickFormatter={format.compactCurrency}
                />
                <ReferenceLine
                    {...CHART_REFERENCE_LINE_PROPS}
                    label={{
                        ...CHART_REFERENCE_LABEL_PROPS,
                        position: 'right',
                        value: t('line.target'),
                    }}
                    y={targetLine}
                />
                <ReferenceLine
                    {...CHART_REFERENCE_LINE_PROPS}
                    label={{
                        ...CHART_REFERENCE_LABEL_PROPS,
                        position: 'right',
                        value: t('line.drawdown'),
                    }}
                    y={drawdownLine}
                />
                {Array.from({ length: pathCount }, (_, index) => (
                    <Line
                        connectNulls={false}
                        dataKey={`p${index}`}
                        dot={false}
                        isAnimationActive={false}
                        key={index}
                        stroke="var(--color-sample)"
                        strokeOpacity={0.18}
                        strokeWidth={1}
                        type="monotone"
                    />
                ))}
                <Line
                    connectNulls
                    dataKey="median"
                    dot={false}
                    isAnimationActive={false}
                    stroke="var(--color-median)"
                    strokeWidth={CHART_STROKE_WIDTH}
                    type="monotone"
                />
            </LineChart>
        </ChartContainer>
    );
}

function buildChartData(curves: readonly number[][]): SampledPathChartRow[] {
    if (curves.length === 0) return [];
    let maxLength = 0;
    for (const c of curves) if (c.length > maxLength) maxLength = c.length;

    const rows: SampledPathChartRow[] = [];
    for (let day = 0; day < maxLength; day++) {
        const row: SampledPathChartRow = { day, median: null };
        const valuesAtDay: number[] = [];
        for (const [index, curve] of curves.entries()) {
            const v = curve[day];
            row[`p${index}`] = v ?? null;
            if (v !== undefined) valuesAtDay.push(v);
        }
        if (valuesAtDay.length > 0) {
            row.median = median(valuesAtDay);
        }
        rows.push(row);
    }
    return rows;
}
