'use client';

import { eachDayOfInterval, parseISO } from 'date-fns';
import { useMemo } from 'react';
import { BarChart, BarStack } from 'recharts';

import type { ConversionResult } from '~/lib/accounting/core/types';

import { ToolPanel } from '~/components/ToolPanel';
import { type ChartConfig, ChartContainer } from '~/components/ui/chart';
import {
    CHART_MARGIN,
    ChartPeriodAxis,
    ChartValueAxis,
} from '~/components/ui/chart/chart-axes';
import { ChartBar } from '~/components/ui/chart/chart-series';
import { ChartTooltip } from '~/components/ui/chart/chart-tooltip';
import { SeriesLook, SeriesShape } from '~/components/ui/chart/series-look';
import { euroTicks } from '~/components/ui/chart/tick-text';
import { valueScaleOf } from '~/components/ui/chart/value-scale';
import { useText } from '~/lib/i18n/useText';
import { localIsoDate } from '~/lib/localDate';

const TOP_COUNTERPART_COUNT = 10;
const FULL_WIDTH_PERCENT = 100;

interface BookedDay {
    readonly date: string;
    readonly in: number;
    readonly out: number;
}

export function ResultsCharts({ result }: { result: ConversionResult }) {
    const { format, t } = useText('accounting.bookings.charts');
    const perDayConfig = {
        in: {
            label: t('in'),
            look: SeriesLook.Solid,
            shape: SeriesShape.Bar,
        },
        out: {
            label: t('out'),
            look: SeriesLook.Striped,
            shape: SeriesShape.Bar,
        },
    } satisfies ChartConfig;
    const byDay = useMemo(() => bookedPerDay(result.bookings), [result]);
    const scale = valueScaleOf(
        byDay.flatMap((day) => [day.in, day.out]),
        { hasZero: true },
    );

    const topCounterparts = useMemo(() => {
        const map = new Map<string, number>();
        for (const b of result.bookings) {
            map.set(
                b.counterpartName,
                (map.get(b.counterpartName) ?? 0) + b.amountEur,
            );
        }
        return [...map]
            .map(([name, value]) => ({ name, value }))
            .toSorted((a, b) => b.value - a.value)
            .slice(0, TOP_COUNTERPART_COUNT);
    }, [result]);
    const largestCounterpartValue = topCounterparts[0]?.value ?? 0;

    return (
        <div className="grid gap-6 lg:grid-cols-2">
            <ToolPanel
                description={t('perDayDescription')}
                title={t('perDayTitle')}
            >
                <ChartContainer config={perDayConfig}>
                    <BarChart
                        data={byDay}
                        margin={CHART_MARGIN}
                        stackOffset="sign"
                    >
                        <ChartValueAxis
                            scale={scale}
                            text={euroTicks(format, scale)}
                        />
                        <ChartPeriodAxis
                            dataKey="date"
                            names={byDay.map(({ date }) => date)}
                            text={format.dayMonth}
                        />
                        <ChartTooltip<BookedDay>
                            labelOf={({ date }) => format.date(date)}
                            valueText={(value) => format.euros(value)}
                        />
                        <BarStack radius={3}>
                            <ChartBar dataKey="in" isStacked />
                            <ChartBar dataKey="out" isStacked />
                        </BarStack>
                    </BarChart>
                </ChartContainer>
            </ToolPanel>

            <ToolPanel description={t('topDescription')} title={t('topTitle')}>
                <ol className="m-0 flex list-none flex-col gap-3.5 p-0">
                    {topCounterparts.map((row) => (
                        <li className="flex flex-col gap-1.5" key={row.name}>
                            <div className="flex items-baseline justify-between gap-4 text-sm">
                                <span className="truncate text-ink">
                                    {row.name}
                                </span>
                                <span className="shrink-0 text-ink-muted tabular-nums">
                                    {format.wholeEuros(row.value)}
                                </span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-surface-high">
                                <div
                                    className="h-full rounded-full bg-camel"
                                    style={{
                                        width: `${String(
                                            largestCounterpartValue > 0
                                                ? (row.value /
                                                      largestCounterpartValue) *
                                                      FULL_WIDTH_PERCENT
                                                : 0,
                                        )}%`,
                                    }}
                                />
                            </div>
                        </li>
                    ))}
                </ol>
            </ToolPanel>
        </div>
    );
}

function bookedPerDay(bookings: ConversionResult['bookings']): BookedDay[] {
    const byDate = Map.groupBy(bookings, ({ date }): string => date);
    const dates = byDate
        .keys()
        .toArray()
        .toSorted((one, other) => one.localeCompare(other));
    const start = dates[0];
    const end = dates.at(-1);
    if (start === undefined || end === undefined) return [];
    return eachDayOfInterval({
        end: parseISO(end),
        start: parseISO(start),
    }).map((day) => {
        const date = localIsoDate(day);
        let received = 0;
        let paid = 0;
        const booked = byDate.get(date) ?? [];
        for (const { amountEur, direction } of booked) {
            if (direction === 'IN') received += amountEur;
            else paid += amountEur;
        }
        return { date, in: received, out: 0 - paid };
    });
}
