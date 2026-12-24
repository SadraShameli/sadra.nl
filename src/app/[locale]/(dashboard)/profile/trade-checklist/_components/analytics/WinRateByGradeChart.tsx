'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';
import { Bar, BarChart, XAxis, YAxis } from 'recharts';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import {
    CHART_BAR_PROPS,
    CHART_X_AXIS_PROPS,
    CHART_Y_AXIS_PROPS,
    type ChartConfig,
    ChartContainer,
} from '~/components/ui/chart';
import { EmptyState } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { type LightAssessment, winRateByGrade } from '~/lib/trading/analytics';

import {
    WIN_RATE_CHART_TOP_MARGIN,
    WinRateBarLabels,
} from './WinRateBarLabels';

export function WinRateByGradeChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const chartConfig: ChartConfig = {
        winRate: { color: 'var(--chart-1)', label: t('shared.winRate') },
    };
    const data = useMemo(() => {
        return winRateByGrade(assessments).filter((d) => d.count > 0);
    }, [assessments]);

    if (isPending) return <ChartSkeleton />;

    return data.length === 0 ? (
        <EmptyState
            description={t('analytics.winRateByGradeEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.noOutcomesYet')}
        />
    ) : (
        <ChartContainer
            className="app-trade-checklist__win-rate-chart"
            config={chartConfig}
        >
            <BarChart
                data={data}
                margin={{
                    bottom: 36,
                    left: 0,
                    right: 12,
                    top: WIN_RATE_CHART_TOP_MARGIN,
                }}
            >
                <XAxis {...CHART_X_AXIS_PROPS} dataKey="grade" />
                <YAxis
                    {...CHART_Y_AXIS_PROPS}
                    domain={[0, 1]}
                    tickFormatter={(v: number) => format.percent(v, 0)}
                />
                <Bar
                    {...CHART_BAR_PROPS}
                    dataKey="winRate"
                    fill="var(--color-winRate)"
                >
                    <WinRateBarLabels />
                </Bar>
            </BarChart>
        </ChartContainer>
    );
}
