'use client';

import { useMemo } from 'react';

import { gradeText } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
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
                    name: gradeText(grade),
                    value: winRate,
                })),
        [assessments],
    );

    if (isPending) return <ChartSkeleton />;

    return (
        <OutcomeBarChart
            bars={bars}
            className="app-trade-checklist__win-rate-chart"
            measure={OutcomeMeasure.WinRate}
            nameLabel={t('shared.grade')}
        />
    );
}
