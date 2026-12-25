'use client';

import { ComposedChart } from 'recharts';

import type { ProjectionMonthEnd } from '~/lib/prop-calculator/economics';

import { monthAxisOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/charts/months';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartBand, ChartLine } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';

interface MonthPoint {
    readonly band: readonly [number, number];
    readonly median: number;
    readonly month: number;
}

export default function MonthEndChart({
    bankroll,
    monthEnds,
}: {
    bankroll: number;
    monthEnds: readonly ProjectionMonthEnd[];
}) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        band: {
            label: t('series.bankrollBand'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Band,
        },
        median: {
            label: t('series.medianBankroll'),
            look: SeriesLook.Solid,
        },
    };
    const data: readonly MonthPoint[] = [
        { band: [bankroll, bankroll], median: bankroll, month: 0 },
        ...monthEnds.map((row) => ({
            band: [row.cashP10, row.cashP90] as const,
            median: row.cashP50,
            month: row.month,
        })),
    ];
    const scale = valueScaleOf(data.flatMap(({ band }) => band));
    return (
        <ChartContainer
            className="app-prop-calculator__bankroll-month-end-chart"
            config={chartConfig}
            xAxisLabel={t('axis.months')}
        >
            <ComposedChart data={[...data]} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartNumberAxis
                    dataKey="month"
                    scale={monthAxisOf(data.map(({ month }) => month))}
                    text={format.count}
                />
                <ChartTooltip<MonthPoint>
                    labelOf={({ month }) =>
                        t('axis.monthAt', { month: format.count(month) })
                    }
                    valueText={(value) => format.currency(value)}
                />
                <ChartBand dataKey="band" />
                <ChartLine dataKey="median" hasDots />
            </ComposedChart>
        </ChartContainer>
    );
}
