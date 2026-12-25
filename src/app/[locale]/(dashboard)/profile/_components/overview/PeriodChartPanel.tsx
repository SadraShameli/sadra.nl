'use client';

import { ChartLine, ListChecks } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import { StartWorkoutButton } from '~/app/[locale]/(dashboard)/profile/lifting/_components/StartWorkoutButton';
import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { SegmentedSwitch } from '~/components/dashboard';
import { Button } from '~/components/ui/button';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { SkeletonText } from '~/components/ui/skeleton';
import { type PeriodSummary } from '~/lib/dashboard';
import { type AppRoute } from '~/lib/i18n/AppRoute';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { OverviewMeasure } from './OverviewMeasure';
import { OverviewPanel } from './OverviewPanel';

const OverviewChart = dynamic(
    async () => {
        const charts = await import('./OverviewCharts');
        return charts.OverviewChart;
    },
    { loading: () => <ChartSkeleton size={ChartSize.Compact} />, ssr: false },
);

const MEASURE_ROUTE: Readonly<Record<OverviewMeasure, AppRoute>> = {
    [OverviewMeasure.PlanFollowed]: routes.tradeChecklist.analytics,
    [OverviewMeasure.Result]: routes.tradeChecklist.analytics,
    [OverviewMeasure.Workouts]: routes.lifting.analytics,
};

export function PeriodChartPanel({
    isLoading,
    measures,
    summary,
}: {
    readonly isLoading: boolean;
    readonly measures: readonly OverviewMeasure[];
    readonly summary: PeriodSummary;
}) {
    const text = useText('profile.overview.chart');
    const { t } = text;
    const checklist = useText('tradeChecklist');
    const [chosen, setChosen] = useState<null | OverviewMeasure>(null);
    const measure = chosen ?? measures[0] ?? OverviewMeasure.Result;
    const hasData = {
        [OverviewMeasure.PlanFollowed]: summary.judged > 0,
        [OverviewMeasure.Result]: summary.resultCount > 0,
        [OverviewMeasure.Workouts]: summary.finishedWorkouts > 0,
    }[measure];
    return (
        <OverviewPanel
            actions={
                measures.length > 1 && (
                    <SegmentedSwitch
                        className="max-sm:*:px-2 max-sm:*:text-xs"
                        label={t('show')}
                        onValueChange={setChosen}
                        options={measures.map((value) => ({
                            label: t(`measures.${value}`),
                            value,
                        }))}
                        value={measure}
                    />
                )
            }
            description={
                isLoading ? (
                    <SkeletonText className="w-56" />
                ) : (
                    noteOf(text, checklist, measure, summary)
                )
            }
            href={MEASURE_ROUTE[measure]}
            title={t('title')}
        >
            <div className="max-md:pt-14">
                {isLoading ? (
                    <ChartSkeleton size={ChartSize.Compact} />
                ) : hasData ? (
                    <OverviewChart measure={measure} summary={summary} />
                ) : (
                    <ChartEmpty
                        action={
                            measure === OverviewMeasure.Workouts ? (
                                <StartWorkoutButton />
                            ) : (
                                <Button asChild>
                                    <Link href={routes.tradeChecklist.index}>
                                        <ListChecks />
                                        {t(`emptyAction.${measure}`)}
                                    </Link>
                                </Button>
                            )
                        }
                        description={t(`empty.${measure}`)}
                        icon={ChartLine}
                        size={ChartSize.Compact}
                        title={t('emptyTitle')}
                    />
                )}
            </div>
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
            if (summary.judged === 0) return t('planNote');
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
            return summary.sets === 0
                ? t('emptyWorkoutsNote')
                : t('workoutsNote', { count: summary.sets });
        }
    }
}
