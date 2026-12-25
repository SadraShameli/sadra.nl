'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { useText } from '~/lib/i18n/useText';
import { type LightAssessment, winRateByGrade } from '~/lib/trading/analytics';

import { OutcomeBarChart, OutcomeMeasure } from './OutcomeBarChart';

export function WinRateByGradeChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const bars = useMemo(
        () =>
            winRateByGrade(assessments)
                .filter(({ count }) => count > 0)
                .map(({ count, grade, winRate }) => ({
                    count,
                    name: grade,
                    value: winRate,
                })),
        [assessments],
    );

    if (isPending) return <ChartSkeleton />;

    return bars.length === 0 ? (
        <ChartEmpty
            description={t('analytics.winRateByGradeEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.noOutcomesYet')}
        />
    ) : (
        <OutcomeBarChart
            bars={bars}
            className="app-trade-checklist__win-rate-chart"
            measure={OutcomeMeasure.WinRate}
        />
    );
}
