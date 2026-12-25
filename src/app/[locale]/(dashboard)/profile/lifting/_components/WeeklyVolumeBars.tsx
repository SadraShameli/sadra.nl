'use client';

import { BarChart } from 'recharts';

import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartPeriodAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { unitTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { type WeekTonnage } from '~/lib/lifting/localDayTrends';
import { type UnitWeight } from '~/lib/lifting/types';

interface WeekBar extends WeekTonnage {
    readonly volume: number;
}

export default function WeeklyVolumeBars({
    unitWeight,
    weeks,
}: {
    readonly unitWeight: UnitWeight;
    readonly weeks: readonly WeekTonnage[];
}) {
    const { format, t } = useText('lifting');
    const bars: WeekBar[] = weeks.map((week) => ({
        ...week,
        volume: WeightUnit.toDisplay(week.tonnageKg, unitWeight),
    }));
    const scale = valueScaleOf(
        bars.map(({ volume }) => volume),
        { hasZero: true },
    );
    const config: ChartConfig = {
        volume: {
            label: t('shared.volume'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
    };
    return (
        <ChartContainer config={config}>
            <BarChart data={bars} margin={CHART_MARGIN}>
                <ChartValueAxis
                    scale={scale}
                    text={unitTicks(format, scale, unitWeight)}
                />
                <ChartPeriodAxis dataKey="from" text={format.dayMonth} />
                <ChartTooltip<WeekBar>
                    labelOf={({ from, to }) => format.dateRange(from, to)}
                    notesOf={({ workouts }) => [
                        {
                            label: t('shared.workouts'),
                            value: format.count(workouts),
                        },
                    ]}
                    valueText={(value) =>
                        format.withUnit(format.count(value), unitWeight)
                    }
                />
                <ChartBar dataKey="volume" />
            </BarChart>
        </ChartContainer>
    );
}
