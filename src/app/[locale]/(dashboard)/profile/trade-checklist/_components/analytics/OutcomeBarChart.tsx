'use client';

import { type ComponentProps } from 'react';
import { BarChart } from 'recharts';

import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    BarLabels,
    LABELLED_BAR_MARGIN,
} from '~/components/ui/chart/bar-labels';
import {
    CHART_MARGIN,
    ChartNameAxis,
    ChartValueAxis,
    NAME_BREAK,
} from '~/components/ui/chart/chart-axes';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { percentTicks, rTicks } from '~/components/ui/chart/tick-text';
import { PERCENT_SCALE, valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';

export enum OutcomeMeasure {
    AverageR = 'average-r',
    WinRate = 'win-rate',
}

interface OutcomeBar {
    readonly count: number;
    readonly name: string;
    readonly value: number;
}

interface OutcomeBarChartProperties extends Pick<
    ComponentProps<typeof ChartContainer>,
    'className' | 'size'
> {
    readonly bars: readonly OutcomeBar[];
    readonly measure: OutcomeMeasure;
    readonly nameLabel: string;
}

interface OutcomeRow {
    readonly count: number;
    readonly label: string;
    readonly name: string;
    readonly value: null | number;
}

const LABEL_ROOM = 1.2;

const HIGH_WIN_RATE = 0.9;

export function OutcomeBarChart({
    bars,
    measure,
    nameLabel,
    ...container
}: OutcomeBarChartProperties) {
    const { format, t } = useText('tradeChecklist');
    const isWinRate = measure === OutcomeMeasure.WinRate;
    const label = t(isWinRate ? 'shared.winRate' : 'analytics.averageOutcome');
    const config: ChartConfig = {
        value: { label, look: SeriesLook.Solid, shape: SeriesShape.Bar },
    };
    const scale = isWinRate
        ? PERCENT_SCALE
        : valueScaleOf(
              bars.map(({ value }) => value * LABEL_ROOM),
              { hasZero: true },
          );
    const valueText = (value: number) =>
        isWinRate ? format.percent(value) : format.r(value, 1);
    const barName = (name: string, count: number) =>
        `${name}${NAME_BREAK}(${format.count(count)})`;
    const rows = bars.map(({ count, name, value }): OutcomeRow => ({
        count,
        label: barName(name, count),
        name,
        value: count === 0 ? null : value,
    }));
    return (
        <ChartContainer
            {...container}
            config={config}
            xAxisLabel={t('analytics.withTradeCount', { name: nameLabel })}
            yAxisLabel={label}
        >
            <BarChart
                data={rows}
                margin={
                    isWinRate && bars.some(({ value }) => value > HIGH_WIN_RATE)
                        ? LABELLED_BAR_MARGIN
                        : CHART_MARGIN
                }
            >
                <ChartValueAxis
                    scale={scale}
                    text={
                        isWinRate
                            ? percentTicks(format, scale)
                            : rTicks(format, scale)
                    }
                />
                <ChartNameAxis
                    dataKey="label"
                    names={rows.map((row) => row.label)}
                />
                <ChartTooltip<OutcomeRow>
                    labelOf={({ name }) => name}
                    notesOf={({ count }) => [
                        {
                            label: t('analytics.trades'),
                            value: format.count(count),
                        },
                    ]}
                    valueText={valueText}
                />
                <ChartBar dataKey="value" />
                <BarLabels
                    barCount={rows.length}
                    labels={bars
                        .filter(({ count }) => count > 0)
                        .map(({ count, name, value }) => ({
                            name: barName(name, count),
                            text: isWinRate
                                ? format.percent(value)
                                : format.signed(value, 1),
                            value,
                        }))}
                />
            </BarChart>
        </ChartContainer>
    );
}
