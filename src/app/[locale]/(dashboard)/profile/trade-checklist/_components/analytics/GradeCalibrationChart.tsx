'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';
import {
    Bar,
    BarChart,
    LabelList,
    ReferenceLine,
    XAxis,
    YAxis,
} from 'recharts';

import { ChartSkeleton } from '~/components/ChartSkeleton';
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
import { useText } from '~/lib/i18n/useText';
import {
    gradeCalibration,
    type LightAssessment,
} from '~/lib/trading/analytics';

export function GradeCalibrationChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const chartConfig: ChartConfig = {
        avgR: { color: 'var(--chart-2)', label: t('analytics.averageOutcome') },
    };
    const data = useMemo(
        () => gradeCalibration(assessments).filter((d) => d.count > 0),
        [assessments],
    );

    if (isPending) return <ChartSkeleton />;

    return data.length === 0 ? (
        <EmptyState
            description={t('analytics.calibrationEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.noOutcomesYet')}
        />
    ) : (
        <ChartContainer
            className="app-trade-checklist__grade-calibration-chart"
            config={chartConfig}
        >
            <BarChart
                data={data}
                margin={{ bottom: 36, left: 0, right: 12, top: 20 }}
            >
                <XAxis {...CHART_X_AXIS_PROPS} dataKey="grade" />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    tickFormatter={(v: number) => `${format.decimal(v, 1, 1)}R`}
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
                                ? t('analytics.sampleSize', { count: v })
                                : ''
                        }
                        position="top"
                    />
                </Bar>
            </BarChart>
        </ChartContainer>
    );
}
