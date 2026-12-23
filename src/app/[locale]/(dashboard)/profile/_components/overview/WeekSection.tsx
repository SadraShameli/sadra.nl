'use client';

import { CalendarDays } from 'lucide-react';
import { useState } from 'react';

import type { OverviewAssessment, OverviewWorkout } from '~/lib/dashboard';

import {
    DashboardLink,
    DashboardSection,
    SegmentedSwitch,
} from '~/components/dashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs';
import { bucketByLocalDay, type LocalDayBucket } from '~/lib/dashboard';
import { type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';
import { dayTabLabel } from './overviewText';
import { AssessmentLane, LaneAxis, LaneGroup, WorkoutLane } from './WeekLanes';

enum WeekFilter {
    All = 'all',
    Lifting = 'lifting',
    Trading = 'trading',
}

const FILTER_ORDER = [
    WeekFilter.All,
    WeekFilter.Trading,
    WeekFilter.Lifting,
] as const;

export function WeekSection({
    assessments,
    now,
    workouts,
}: {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date;
    readonly workouts: readonly OverviewWorkout[];
}) {
    const { format, t } = useText('profile.overview.week');
    const [filter, setFilter] = useState(WeekFilter.All);
    const [chosenDay, setChosenDay] = useState<null | string>(null);
    const days = bucketByLocalDay({ assessments, now, workouts }).map(
        (bucket) => ({ bucket, key: String(bucket.day.getTime()) }),
    );
    const selected =
        days.find(({ key }) => key === chosenDay)?.key ?? days.at(-1)?.key;
    return (
        <DashboardSection
            actions={
                <DashboardLink href={routes.tradeChecklist.calendar} isOutside>
                    {t('calendar')}
                </DashboardLink>
            }
            className="@container"
            title={t('title')}
        >
            <Tabs
                className="gap-0"
                onValueChange={setChosenDay}
                value={selected}
            >
                <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line">
                    <TabsList
                        aria-label={t('day')}
                        className="w-full gap-0 @2xl:w-auto"
                        variant="line"
                    >
                        {days.map(({ bucket, key }) => (
                            <TabsTrigger
                                className="h-10.5 min-w-0 flex-1 px-0 font-medium after:inset-x-1.25! after:bottom-0! after:bg-camel hover:text-ink data-[state=active]:font-semibold data-[state=active]:shadow-none @max-2xl:type-dashboard-detail! @2xl:flex-none @2xl:px-2.75"
                                key={key}
                                value={key}
                            >
                                {dayTabLabel(format, bucket.day)}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <div className="mb-2">
                        <SegmentedSwitch
                            label={t('show')}
                            onValueChange={setFilter}
                            options={FILTER_ORDER.map((value) => ({
                                label: t(`filters.${value}`),
                                value,
                            }))}
                            value={filter}
                        />
                    </div>
                </div>
                {days.map(({ bucket, key }) => (
                    <TabsContent key={key} value={key}>
                        <DayPanel bucket={bucket} filter={filter} />
                    </TabsContent>
                ))}
            </Tabs>
        </DashboardSection>
    );
}

function DayPanel({
    bucket,
    filter,
}: {
    readonly bucket: LocalDayBucket;
    readonly filter: WeekFilter;
}) {
    const { format, t } = useText('profile.overview.week');
    const assessments =
        filter === WeekFilter.Lifting
            ? []
            : bucket.assessments.toSorted(
                  (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
              );
    const workouts =
        filter === WeekFilter.Trading
            ? []
            : bucket.workouts.toSorted(
                  (a, b) => a.startedAt.getTime() - b.startedAt.getTime(),
              );
    if (assessments.length === 0 && workouts.length === 0) {
        const hidden = daySummary(
            t,
            bucket.assessments.length,
            bucket.workouts.length,
        );
        return (
            <OverviewEmpty
                description={
                    hidden === ''
                        ? t('chooseAnotherDay')
                        : t('hiddenByFilter', { hidden })
                }
                icon={CalendarDays}
                title={t(`emptyTitles.${filter}`)}
            />
        );
    }
    return (
        <>
            <div className="flex justify-between gap-3 pt-5 pb-2.5 type-dashboard-detail">
                <span className="font-semibold">
                    {format.weekdayDate(bucket.day)}
                </span>
                <span className="text-right text-ink-muted">
                    {daySummary(t, assessments.length, workouts.length)}
                </span>
            </div>
            <LaneAxis />
            {assessments.length > 0 && (
                <LaneGroup
                    href={routes.tradeChecklist.journal}
                    title={t('filters.trading')}
                >
                    {assessments.map((assessment) => (
                        <AssessmentLane
                            assessment={assessment}
                            key={assessment.id}
                        />
                    ))}
                </LaneGroup>
            )}
            {workouts.length > 0 && (
                <LaneGroup
                    href={routes.profile.workouts}
                    title={t('filters.lifting')}
                >
                    {workouts.map((workout) => (
                        <WorkoutLane key={workout.id} workout={workout} />
                    ))}
                </LaneGroup>
            )}
        </>
    );
}

function daySummary(
    t: Translator<'profile.overview.week'>,
    assessments: number,
    workouts: number,
): string {
    return [
        assessments > 0 && t('tradesAssessed', { count: assessments }),
        workouts > 0 && t('workoutCount', { count: workouts }),
    ]
        .filter((part) => part !== false)
        .join(', ');
}
