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
    'className' | 'size' | 'xAxisLabel'
> {
    readonly bars: readonly OutcomeBar[];
    readonly measure: OutcomeMeasure;
}

interface OutcomeRow {
    readonly count: null | number;
    readonly name: string;
    readonly value: null | number;
}

const LABEL_ROOM = 1.4;

export function OutcomeBarChart({
    bars,
    measure,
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
    const rows = bars.map(({ count, name, value }): OutcomeRow =>
        count === 0
            ? { count: null, name, value: null }
            : { count, name, value },
    );
    return (
        <ChartContainer {...container} config={config} yAxisLabel={label}>
            <BarChart
                data={rows}
                margin={isWinRate ? LABELLED_BAR_MARGIN : CHART_MARGIN}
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
                    dataKey="name"
                    names={rows.map(({ name }) => name)}
                />
                <ChartTooltip<OutcomeRow>
                    labelOf={({ name }) => name}
                    notesOf={({ count }) =>
                        count === null
                            ? []
                            : [
                                  {
                                      label: t('analytics.trades'),
                                      value: format.count(count),
                                  },
                              ]
                    }
                    valueText={valueText}
                />
                <ChartBar dataKey="value" />
                <BarLabels
                    barCount={bars.length}
                    labels={bars
                        .filter(({ count }) => count > 0)
                        .map(({ count, name, value }) => ({
                            name,
                            note: t('analytics.sampleSize', { count }),
                            text: valueText(value),
                            value,
                        }))}
                />
            </BarChart>
        </ChartContainer>
    );
}
