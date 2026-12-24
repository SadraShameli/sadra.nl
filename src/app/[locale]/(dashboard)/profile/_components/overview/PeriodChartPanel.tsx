'use client';

import { ChartLine } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import { SegmentedSwitch } from '~/components/dashboard';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import { type PeriodSummary } from '~/lib/dashboard';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { OverviewMeasure } from './OverviewMeasure';
import { OverviewPanel } from './OverviewPanel';

const PLOT_CLASS = 'h-56 w-full';

const OverviewChart = dynamic(
    async () => {
        const charts = await import('./OverviewCharts');
        return charts.OverviewChart;
    },
    { loading: () => <Skeleton className={PLOT_CLASS} />, ssr: false },
);

const MEASURES = [
    OverviewMeasure.Result,
    OverviewMeasure.PlanFollowed,
    OverviewMeasure.Workouts,
] as const;

const MEASURE_ROUTE: Readonly<Record<OverviewMeasure, AppRoute>> = {
    [OverviewMeasure.PlanFollowed]: routes.tradeChecklist.analytics,
    [OverviewMeasure.Result]: routes.tradeChecklist.analytics,
    [OverviewMeasure.Workouts]: routes.lifting.analytics,
};

export function PeriodChartPanel({
    isLoading,
    summary,
}: {
    readonly isLoading: boolean;
    readonly summary: PeriodSummary;
}) {
    const text = useText('profile.overview.chart');
    const { t } = text;
    const checklist = useText('tradeChecklist');
    const [measure, setMeasure] = useState(OverviewMeasure.Result);
    const hasData = {
        [OverviewMeasure.PlanFollowed]: summary.judged > 0,
        [OverviewMeasure.Result]: summary.resultCount > 0,
        [OverviewMeasure.Workouts]: summary.finishedWorkouts > 0,
    }[measure];
    return (
        <OverviewPanel
            actions={
                <SegmentedSwitch
                    label={t('show')}
                    onValueChange={setMeasure}
                    options={MEASURES.map((value) => ({
                        label: t(`measures.${value}`),
                        value,
                    }))}
                    value={measure}
                />
            }
            description={
                isLoading ? (
                    <SkeletonText className="w-56" />
                ) : (
                    noteOf(text, checklist, measure, summary)
                )
            }
            href={MEASURE_ROUTE[measure]}
            title={t(`measures.${measure}`)}
        >
            {isLoading ? (
                <Skeleton className={PLOT_CLASS} />
            ) : hasData ? (
                <OverviewChart measure={measure} summary={summary} />
            ) : (
                <EmptyState
                    className="h-56"
                    description={t(`empty.${measure}`)}
                    icon={ChartLine}
                    size={EmptyStateSize.Compact}
                    title={t('emptyTitle')}
                />
            )}
        </OverviewPanel>
    );
}

function noteOf(
    { t }: TextContext<'profile.overview.chart'>,
    checklist: TextContext<'tradeChecklist'>,
    measure: OverviewMeasure,
    summary: PeriodSummary,
): string {
    switch (measure) {
        case OverviewMeasure.PlanFollowed: {
            return summary.topDeviation === null
                ? t('noDeviation')
                : t('topDeviation', {
                      deviation: checklist.t(
                          `labels.deviations.${summary.topDeviation}`,
                      ),
                  });
        }
        case OverviewMeasure.Result: {
            return t('resultNote');
        }
        case OverviewMeasure.Workouts: {
            return t('workoutsNote', { count: summary.sets });
        }
    }
}
