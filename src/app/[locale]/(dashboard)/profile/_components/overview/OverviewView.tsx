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
import { OverviewStats } from './OverviewStats';
import { PeriodChartPanel } from './PeriodChartPanel';
import { ResultCalendarPanel } from './ResultCalendarPanel';
import { useCurrentMinute } from './useCurrentMinute';

const PERIODS = Object.values(OverviewPeriod);

const UNKNOWN_OVERVIEW: ProfileOverview = {
    assessments: [],
    attention: [],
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
    const now = useIsPagePending() ? null : minute;
    const [period, setPeriod] = useState(OverviewPeriod.Days28);
    const summary = useMemo(
        () => summarizePeriod(overview, period, now ?? NO_DAY_YET),
        [now, overview, period],
    );
    const isLoading = now === null;
    return (
        <DashboardPage
            actions={
                <ToolbarSelect
                    label={t('period')}
                    onValueChange={(value) =>
                        setPeriod(parseEnum(OverviewPeriod, value) ?? period)
                    }
                    options={PERIODS.map((value) => ({
                        label: t(`periods.${value}`),
                        value,
                    }))}
                    value={period}
                />
            }
            description={
                isLoading ? (
                    <SkeletonText className="w-40" />
                ) : (
                    format.weekdayDateTitle(now)
                )
            }
            title={t('title')}
        >
            <div className="flex flex-col gap-6">
                <OverviewStats
                    isLoading={isLoading}
                    overview={overview}
                    summary={summary}
                />
                <PeriodChartPanel isLoading={isLoading} summary={summary} />
                <div className="grid gap-6 lg:grid-cols-2">
                    <NeedsYouPanel
                        entries={overview.attention}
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
                <ResultCalendarPanel
                    assessments={overview.assessments}
                    now={now}
                />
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
