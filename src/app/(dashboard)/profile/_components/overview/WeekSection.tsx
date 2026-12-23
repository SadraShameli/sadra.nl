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
import { formatCountOf, formatDisplayWeekdayDate } from '~/lib/format';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';
import { dayTabLabel } from './overviewText';
import { AssessmentLane, LaneAxis, LaneGroup, WorkoutLane } from './WeekLanes';

enum WeekFilter {
    All = 'all',
    Lifting = 'lifting',
    Trading = 'trading',
}

const FILTERS = [
    { label: 'All', value: WeekFilter.All },
    { label: 'Trading', value: WeekFilter.Trading },
    { label: 'Lifting', value: WeekFilter.Lifting },
];

const EMPTY_TITLE: Readonly<Record<WeekFilter, string>> = {
    [WeekFilter.All]: 'Nothing logged',
    [WeekFilter.Lifting]: 'No workouts this day',
    [WeekFilter.Trading]: 'No trades this day',
};

export function WeekSection({
    assessments,
    now,
    workouts,
}: {
    readonly assessments: readonly OverviewAssessment[];
    readonly now: Date;
    readonly workouts: readonly OverviewWorkout[];
}) {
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
                    Calendar
                </DashboardLink>
            }
            className="@container"
            title="Last 7 days"
        >
            <Tabs
                className="gap-0"
                onValueChange={setChosenDay}
                value={selected}
            >
                <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line">
                    <TabsList
                        aria-label="Day"
                        className="w-full gap-0 @2xl:w-auto"
                        variant="line"
                    >
                        {days.map(({ bucket, key }) => (
                            <TabsTrigger
                                className="h-10.5 min-w-0 flex-1 px-0 font-medium after:inset-x-1.25! after:bottom-0! after:bg-camel hover:text-ink data-[state=active]:font-semibold data-[state=active]:shadow-none @max-2xl:type-dashboard-detail! @2xl:flex-none @2xl:px-2.75"
                                key={key}
                                value={key}
                            >
                                {dayTabLabel(bucket.day)}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                    <div className="mb-2">
                        <SegmentedSwitch
                            label="Show"
                            onValueChange={setFilter}
                            options={FILTERS}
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
            bucket.assessments.length,
            bucket.workouts.length,
        );
        return (
            <OverviewEmpty
                description={
                    hidden === ''
                        ? 'Choose another day.'
                        : `Hidden by the filter: ${hidden}.`
                }
                icon={CalendarDays}
                title={EMPTY_TITLE[filter]}
            />
        );
    }
    return (
        <>
            <div className="flex justify-between gap-3 pt-5 pb-2.5 type-dashboard-detail">
                <span className="font-semibold">
                    {formatDisplayWeekdayDate(bucket.day)}
                </span>
                <span className="text-right text-ink-muted">
                    {daySummary(assessments.length, workouts.length)}
                </span>
            </div>
            <LaneAxis />
            {assessments.length > 0 && (
                <LaneGroup href={routes.tradeChecklist.journal} title="Trading">
                    {assessments.map((assessment) => (
                        <AssessmentLane
                            assessment={assessment}
                            key={assessment.id}
                        />
                    ))}
                </LaneGroup>
            )}
            {workouts.length > 0 && (
                <LaneGroup href={routes.profile.workouts} title="Lifting">
                    {workouts.map((workout) => (
                        <WorkoutLane key={workout.id} workout={workout} />
                    ))}
                </LaneGroup>
            )}
        </>
    );
}

function daySummary(assessments: number, workouts: number): string {
    return [
        assessments > 0 && `${formatCountOf(assessments, 'trade')} assessed`,
        workouts > 0 && formatCountOf(workouts, 'workout'),
    ]
        .filter((part) => part !== false)
        .join(', ');
}
