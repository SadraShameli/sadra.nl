'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    LabelList,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';

import type { WeightCategory } from '~/lib/trading/types';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { FilterToolbar } from '~/components/FilterToolbar';
import { useIsPagePending } from '~/components/PendingPage';
import {
    CHART_BAR_PROPS,
    CHART_REFERENCE_LINE_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { EmptyState } from '~/components/ui/empty-state';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useText } from '~/lib/i18n/useText';
import {
    componentScoreCorrelation,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { weightCategories } from '~/lib/trading/defaults';
import { cn } from '~/lib/utilities';

export function ComponentCorrelationChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const chartConfig: ChartConfig = {
        avgR: { color: 'var(--chart-3)', label: t('analytics.averageOutcome') },
    };
    const [category, setCategory] = useState<WeightCategory>('entry');

    const categories = weightCategories({ t });

    const data = useMemo(
        () =>
            componentScoreCorrelation(assessments, category).map((d) => ({
                ...d,
                bucket: `${d.pctOfMax - 20}–${d.pctOfMax}%`,
            })),
        [assessments, category],
    );

    const totalWithData = data.reduce((s, d) => s + d.count, 0);

    return (
        <div
            className={cn(
                'app-trade-checklist__correlation-chart',
                'flex flex-col gap-3',
            )}
        >
            <FilterToolbar label={t('analytics.correlationFilter')}>
                <ToolbarSelect
                    label={t('analytics.component')}
                    onValueChange={(v) => {
                        const next = categories.find((c) => c.key === v);
                        if (next) setCategory(next.key);
                    }}
                    options={categories.map((c) => ({
                        label: c.label,
                        value: c.key,
                    }))}
                    value={category}
                />
            </FilterToolbar>

            {isPending ? (
                <ChartSkeleton />
            ) : totalWithData === 0 ? (
                <EmptyState
                    description={t('analytics.correlationEmptyDescription')}
                    icon={ChartColumn}
                    title={t('analytics.correlationEmptyTitle')}
                />
            ) : (
                <ChartContainer config={chartConfig}>
                    <BarChart
                        data={data}
                        margin={{ bottom: 36, left: 0, right: 12, top: 20 }}
                    >
                        <XAxis {...CHART_X_AXIS_PROPS} dataKey="bucket" />
                        <YAxis
                            {...CHART_Y_AXIS_PROPS}
                            tickFormatter={(v: number) =>
                                `${format.decimal(v, 1, 1)}R`
                            }
                        />
                        <ReferenceLine
                            {...CHART_REFERENCE_LINE_PROPS}
                            stroke="var(--muted-foreground)"
                            y={0}
                        />
                        <Bar
                            {...CHART_BAR_PROPS}
                            dataKey="avgR"
                            fill="var(--color-avgR)"
                        >
                            <LabelList
                                dataKey="count"
                                fill="var(--muted-foreground)"
                                fontSize={11}
                                formatter={(v: unknown) =>
                                    typeof v === 'number'
                                        ? t('analytics.sampleSize', {
                                              count: v,
                                          })
                                        : ''
                                }
                                position="top"
                            />
                        </Bar>
                    </BarChart>
                </ChartContainer>
            )}
        </div>
    );
}
