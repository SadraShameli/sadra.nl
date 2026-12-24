'use client';

import { Line, LineChart, ReferenceLine, XAxis, YAxis } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import {
    CHART_REFERENCE_LINE_PROPS,
    CHART_STROKE_WIDTH,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { useText } from '~/lib/i18n/useText';

import { type SnapshotSeries } from './snapshotSeries';

export function SnapshotHistoryChart({
    series,
}: {
    readonly series: SnapshotSeries;
}) {
    const { format, t } = useText('propAccountDetail');
    const chartConfig: ChartConfig = {
        balance: {
            color: 'var(--chart-1)',
            label: t('state.history.balance'),
        },
        event: {
            color: 'var(--chart-2)',
            label: t('state.history.event'),
        },
    };
    const snapshotDates = new Set(series.points.map((point) => point.asOf));
    return (
                <ChartContainer
                    aria-label={t('state.history.balanceHistory')}
                    className="app-prop-accounts__snapshot-chart"
                    config={chartConfig}
                    role="img"
                    size={ChartSize.Compact}
                >
                    <LineChart
                        data={series.points}
                        margin={{ bottom: 8, left: 0, right: 12, top: 10 }}
                    >
                        <XAxis
                            {...CHART_X_AXIS_PROPS}
                            dataKey="asOf"
                            tickFormatter={(value: string) =>
                                format.date(value)
                            }
                        />
                        <YAxis
                            {...CHART_Y_AXIS_PROPS}
                            domain={['auto', 'auto']}
                            tickFormatter={(value: number) =>
                                format.compactCurrency(value)
                            }
                        />
                        {series.markers
                            .filter((marker) => snapshotDates.has(marker.on))
                            .map((marker) => (
                                <ReferenceLine
                                    {...CHART_REFERENCE_LINE_PROPS}
                                    key={marker.id}
                                    stroke="var(--color-event)"
                                    x={marker.on}
                                />
                            ))}
                        <Line
                            dataKey="balance"
                            dot
                            isAnimationActive={false}
                            stroke="var(--color-balance)"
                            strokeWidth={CHART_STROKE_WIDTH}
                            type="linear"
                        />
                    </LineChart>
                </ChartContainer>
    );
}
