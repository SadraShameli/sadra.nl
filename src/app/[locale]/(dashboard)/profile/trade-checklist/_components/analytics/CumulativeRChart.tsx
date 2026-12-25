'use client';

import { ChartLine } from 'lucide-react';
import { useMemo } from 'react';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { rTicks } from '~/components/ui/chart/tick-text';
import { dayTime } from '~/components/ui/chart/time-axis';
import TimeLineChart from '~/components/ui/chart/time-line-chart';
import { useText } from '~/lib/i18n/useText';
import {
    cumulativeRSeries,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { planDateTime } from '~/lib/trading/planTime';

export function CumulativeRChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const points = useMemo(
        () =>
            cumulativeRSeries(assessments).map(({ cumR, date }) => ({
                at: dayTime(date),
                value: cumR,
            })),
        [assessments],
    );

    if (isPending) return <ChartSkeleton />;

    return points.length === 0 ? (
        <ChartEmpty
            description={t('analytics.cumulativeEmptyDescription')}
            icon={ChartLine}
            title={t('analytics.cumulativeEmptyTitle')}
        />
    ) : (
        <TimeLineChart
            className="app-trade-checklist__cumulative-chart"
            hasZero
            label={t('analytics.cumulativeR')}
            points={points}
            tickTextOf={(scale) => rTicks(format, scale)}
            timeText={(at) => planDateTime(format, new Date(at))}
            valueText={(value) => format.r(value, 1)}
        />
    );
}
