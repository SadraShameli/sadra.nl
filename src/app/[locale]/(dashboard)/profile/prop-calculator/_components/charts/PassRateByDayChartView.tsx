'use client';

import { AreaChart } from 'recharts';

import { ChartSize } from '~/components/ChartSkeleton';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartArea } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook } from '~/components/ui/chart/series-look';
import { percentTicks } from '~/components/ui/chart/tick-text';
import { numberAxisOf, valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';
import { type SimOutputs } from '~/lib/prop-calculator';

import { ChartEmptyState } from './ChartEmptyState';

interface ChartRow {
    readonly day: number;
    readonly passRate: number;
}

interface Properties {
    readonly maxEvalDays: number;
    readonly result: SimOutputs;
    readonly totalTrials: number;
}

const MAX_DAY_STEPS = 8;

export default function PassRateByDayChartView({
    maxEvalDays,
    result,
    totalTrials,
}: Properties) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        passRate: {
            label: t('series.cumulativePassRate'),
            look: SeriesLook.Solid,
        },
    };
    const data = buildPassRateCurve(
        result.daysToPassValues,
        totalTrials,
        maxEvalDays,
    );
    if (result.daysToPassValues.length === 0 || data.length === 0) {
        return (
            <ChartEmptyState
                size={ChartSize.Tall}
                title={t('empty.noPassingTrials')}
            />
        );
    }
    const scale = valueScaleOf(
        data.map(({ passRate }) => passRate),
        { hasZero: true },
    );
    return (
        <ChartContainer
            className="app-prop-calculator__pass-rate-chart"
            config={chartConfig}
            size={ChartSize.Tall}
            xAxisLabel={t('axis.tradingDay')}
        >
            <AreaChart data={data} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={percentTicks(format, scale)}
                />
                <ChartNumberAxis
                    dataKey="day"
                    scale={numberAxisOf(
                        data.map(({ day }) => day),
                        { isWhole: true, maxSteps: MAX_DAY_STEPS },
                    )}
                    text={format.count}
                />
                <ChartTooltip<ChartRow>
                    labelOf={({ day }) =>
                        `${t('axis.tradingDay')} ${format.count(day)}`
                    }
                    valueText={(value) => format.percent(value)}
                />
                <ChartArea dataKey="passRate" type="stepAfter" />
            </AreaChart>
        </ChartContainer>
    );
}

function buildPassRateCurve(
    daysToPassValues: readonly number[],
    totalTrials: number,
    maxDay: number,
): ChartRow[] {
    if (totalTrials === 0) return [];
    const counts = Array.from({ length: maxDay + 1 }, () => 0);
    for (const d of daysToPassValues) {
        const day = Math.max(0, Math.min(maxDay, Math.floor(d)));
        counts[day] = (counts[day] ?? 0) + 1;
    }
    const rows: ChartRow[] = [];
    let cum = 0;
    for (let day = 0; day <= maxDay; day++) {
        cum += counts[day] ?? 0;
        rows.push({ day, passRate: cum / totalTrials });
    }
    return rows;
}
