'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';

import { gradeText } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { useText } from '~/lib/i18n/useText';
import {
    gradeCalibration,
    type LightAssessment,
} from '~/lib/trading/analytics';

import { OutcomeBarChart, OutcomeMeasure } from './OutcomeBarChart';

export function GradeCalibrationChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const bars = useMemo(
        () =>
            gradeCalibration(assessments)
                .filter(({ count }) => count > 0)
                .map(({ avgR, count, grade }) => ({
                    count,
                    name: gradeText(grade),
                    value: avgR,
                })),
        [assessments],
    );

    if (isPending) return <ChartSkeleton />;

    return bars.length === 0 ? (
        <ChartEmpty
            description={t('analytics.calibrationEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.cumulativeEmptyTitle')}
        />
    ) : (
        <OutcomeBarChart
            bars={bars}
            className="app-trade-checklist__grade-calibration-chart"
            measure={OutcomeMeasure.AverageR}
            nameLabel={t('shared.grade')}
        />
    );
}
