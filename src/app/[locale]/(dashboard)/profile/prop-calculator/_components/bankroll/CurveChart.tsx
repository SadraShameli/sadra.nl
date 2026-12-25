'use client';

import { ComposedChart } from 'recharts';

import type { SpendPayoutCurveRow } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_workers/toolsWorkerMessages';

import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartNumberAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import {
    ChartBand,
    ChartEndLabels,
    ChartLine,
} from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { numberAxisOf, valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';

interface CurvePoint {
    readonly band: readonly [number, number];
    readonly budget: number;
    readonly expectedNet: number;
    readonly expectedPayouts: number;
    readonly expectedSpend: number;
}

const LINE_KEYS = [
    'expectedNet',
    'expectedPayouts',
    'expectedSpend',
] as const satisfies (keyof CurvePoint)[];

export default function CurveChart({
    rows,
}: {
    rows: readonly SpendPayoutCurveRow[];
}) {
    const { format, t } = useText('propToolPages.chart');
    const chartConfig: ChartConfig = {
        band: {
            label: t('series.netRange'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Band,
        },
        expectedNet: {
            label: t('series.expectedNet'),
            look: SeriesLook.Solid,
        },
        expectedPayouts: {
            label: t('series.expectedPayouts'),
            look: SeriesLook.Dashed,
        },
        expectedSpend: {
            label: t('series.expectedSpend'),
            look: SeriesLook.Dotted,
        },
    };
    const data = rows
        .flatMap(({ budget, figures }): CurvePoint[] =>
            figures === null
                ? []
                : [
                      {
                          band: [figures.netP10, figures.netP90],
                          budget,
                          expectedNet: figures.expectedNet,
                          expectedPayouts: figures.expectedPayouts,
                          expectedSpend: figures.expectedSpend,
                      },
                  ],
        )
        .toSorted((left, right) => left.budget - right.budget);
    if (data.length === 0) return null;
    const scale = valueScaleOf(
        data.flatMap((point) => [
            ...point.band,
            ...LINE_KEYS.map((key) => point[key]),
        ]),
        { hasZero: true },
    );
    const budgets = numberAxisOf(data.map(({ budget }) => budget));
    return (
        <ChartContainer
            className="app-prop-calculator__bankroll-spend-payout-chart"
            config={chartConfig}
            xAxisLabel={t('axis.budget')}
        >
            <ComposedChart data={data} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={currencyTicks(format, scale)}
                />
                <ChartNumberAxis
                    dataKey="budget"
                    scale={budgets}
                    text={currencyTicks(format, budgets)}
                />
                <ChartTooltip<CurvePoint>
                    labelOf={({ budget }) =>
                        `${t('axis.budget')}: ${format.currency(budget)}`
                    }
                    valueText={(value) => format.currency(value)}
                />
                <ChartBand dataKey="band" />
                {LINE_KEYS.map((key) => (
                    <ChartLine dataKey={key} hasDots key={key} />
                ))}
                <ChartEndLabels keys={LINE_KEYS} rows={data} />
            </ComposedChart>
        </ChartContainer>
    );
}
