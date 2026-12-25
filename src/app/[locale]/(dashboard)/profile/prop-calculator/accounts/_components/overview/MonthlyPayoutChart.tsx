'use client';

import { ChartColumn } from 'lucide-react';
import { BarChart, ReferenceLine } from 'recharts';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    CHART_REFERENCE_LABEL_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    ChartPeriodAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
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
    if (points.length === 0) {
        return (
            <ChartEmpty
                icon={ChartColumn}
                size={ChartSize.Tall}
                title={t('statement.chart.emptyTitle')}
            />
        );
    }
    const config: ChartConfig = {
        payouts: {
            label: t('statement.payoutsReceived'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
        spend: {
            label: t('columns.spend'),
            look: SeriesLook.Striped,
            shape: SeriesShape.Bar,
        },
    };
    const scale = valueScaleOf(
        [
            ...points.flatMap(({ payouts, spend }) => [payouts, spend]),
            targetDollars,
        ],
        { hasZero: true },
    );
    return (
        <ChartContainer
            className="app-prop-accounts__monthly-payout-chart"
            config={config}
            size={ChartSize.Tall}
        >
            <BarChart data={points} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartPeriodAxis dataKey="month" text={format.month} />
                <ChartTooltip<StatementChartPoint>
                    labelOf={({ month }) => format.month(month)}
                    valueText={(value) => format.currency(value, 2)}
                />
                <ChartBar dataKey="payouts" />
                <ChartBar dataKey="spend" />
                {targetDollars !== null && (
                    <ReferenceLine
                        {...CHART_REFERENCE_LINE_PROPS}
                        label={{
                            ...CHART_REFERENCE_LABEL_PROPS,
                            position: 'insideBottomLeft',
                            value: t('statement.chart.target'),
                        }}
                        y={targetDollars}
                    />
                )}
            </BarChart>
        </ChartContainer>
    );
}
