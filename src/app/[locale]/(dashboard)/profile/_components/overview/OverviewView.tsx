'use client';

import { useMemo, useState } from 'react';

import { DashboardPage } from '~/components/dashboard';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import {
    OverviewPeriod,
    type ProfileOverview,
    summarizePeriod,
} from '~/lib/dashboard';
import { useText } from '~/lib/i18n/useText';
import { parseEnum } from '~/lib/utilities';

import { LatestTradesPanel } from './LatestTradesPanel';
import { LiftingPanel } from './LiftingPanel';
import { NeedsYouPanel } from './NeedsYouPanel';
import { OverviewMeasure } from './OverviewMeasure';
import { OverviewStats } from './OverviewStats';
import { PeriodChartPanel } from './PeriodChartPanel';
import { ResultCalendarPanel } from './ResultCalendarPanel';
import { useCurrentMinute } from './useCurrentMinute';

const PERIODS = Object.values(OverviewPeriod);

const UNKNOWN_OVERVIEW: ProfileOverview = {
    assessments: [],
    attention: [],
    isPlanToReview: false,
    payouts: [],
    prep: null,
    program: null,
    propAccounts: { active: 0, stages: '' },
    record: null,
    unitWeight: 'kg',
    workouts: [],
};

const NO_DAY_YET = new Date(0);

export function OverviewView({
    overview,
}: {
    readonly overview: ProfileOverview;
}) {
    const { format, t } = useText('profile.overview');
    const minute = useCurrentMinute();
    const isPending = useIsPagePending();
    const now = isPending ? null : minute;
    const [period, setPeriod] = useState(OverviewPeriod.Days28);
    const summary = useMemo(
        () => summarizePeriod(overview, period, now ?? NO_DAY_YET),
        [now, overview, period],
    );
    const isLoading = now === null;
    const hasTrades = isPending || overview.assessments.length > 0;
    const hasWorkouts = isPending || overview.workouts.length > 0;
    const hasAccounts =
        isPending ||
        overview.propAccounts.active > 0 ||
        overview.payouts.length > 0;
    const hasFigures = hasTrades || hasWorkouts || hasAccounts;
    const measures = [
        ...(hasTrades
            ? [OverviewMeasure.Result, OverviewMeasure.PlanFollowed]
            : []),
        ...(hasWorkouts ? [OverviewMeasure.Workouts] : []),
    ];
    return (
        <DashboardPage
            actions={
                hasFigures && (
                    <ToolbarSelect
                        label={t('period')}
                        onValueChange={(value) =>
                            setPeriod(
                                parseEnum(OverviewPeriod, value) ?? period,
                            )
                        }
                        options={PERIODS.map((value) => ({
                            label: t(`periods.${value}`),
                            value,
                        }))}
                        value={period}
                    />
                )
            }
            description={
                hasFigures ? (
                    isLoading ? (
                        <SkeletonText className="w-72" />
                    ) : (
                        t('lead', { date: format.weekdayDateTitle(now) })
                    )
                ) : (
                    t('welcome')
                )
            }
            title={t('title')}
        >
            <div className="flex flex-col gap-6">
                {hasFigures && (
                    <OverviewStats
                        hasAccounts={hasAccounts}
                        hasTrades={hasTrades}
                        hasWorkouts={hasWorkouts}
                        isLoading={isLoading}
                        overview={overview}
                        summary={summary}
                    />
                )}
                {measures.length > 0 && (
                    <PeriodChartPanel
                        isLoading={isLoading}
                        measures={measures}
                        summary={summary}
                    />
                )}
                <div className="grid items-start gap-6 lg:grid-cols-2">
                    <NeedsYouPanel
                        entries={overview.attention}
                        isPlanToReview={overview.isPlanToReview}
                        now={now}
                        prep={overview.prep}
                    />
                    <LiftingPanel
                        now={now}
                        program={overview.program}
                        record={overview.record}
                        unitWeight={overview.unitWeight}
                        workouts={overview.workouts}
                    />
                </div>
                {hasTrades && (
                    <ResultCalendarPanel
                        assessments={overview.assessments}
                        now={now}
                    />
                )}
                <LatestTradesPanel
                    assessments={overview.assessments}
                    now={now}
                />
            </div>
        </DashboardPage>
    );
}

export function PendingOverview() {
    return (
        <PendingPage>
            <OverviewView overview={UNKNOWN_OVERVIEW} />
        </PendingPage>
    );
}
