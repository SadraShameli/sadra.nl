'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';

import {
    OutcomeBarChart,
    OutcomeMeasure,
} from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/analytics/OutcomeBarChart';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { useText } from '~/lib/i18n/useText';
import { dayOfWeekStats, type LightAssessment } from '~/lib/trading/analytics';

export function DayOfWeekChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const bars = useMemo(
        () =>
            dayOfWeekStats(assessments).map(({ count, dow, winRate }) => ({
                count,
                name: format.weekday(dow),
                value: winRate,
            })),
        [assessments, format],
    );

    if (isPending) return <ChartSkeleton size={ChartSize.Compact} />;

    return bars.some(({ count }) => count > 0) ? (
        <OutcomeBarChart
            bars={bars}
            className="app-trade-checklist__day-of-week-chart"
            measure={OutcomeMeasure.WinRate}
            nameLabel={t('calendar.weekday')}
            size={ChartSize.Compact}
        />
    ) : (
        <ChartEmpty
            description={t('calendar.dayOfWeekEmptyDescription')}
            icon={ChartColumn}
            size={ChartSize.Compact}
            title={t('analytics.noOutcomesYet')}
        />
    );
}
