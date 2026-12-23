'use client';

import { Dumbbell, History, ListChecks, Trophy, Wallet } from 'lucide-react';
import { useState } from 'react';

import type { UnitWeight } from '~/lib/lifting/types';

import {
    DashboardLink,
    DashboardRow,
    DashboardSection,
    SegmentedSwitch,
} from '~/components/dashboard';
import {
    type ActivityEntry,
    ActivityKind,
    type OverviewAssessment,
    type OverviewRecord,
    type OverviewWorkout,
} from '~/lib/dashboard';
import { formatCountOf } from '~/lib/format';
import { DurationFormat, WeightUnit } from '~/lib/lifting/format';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';
import { relativeDayLabel } from './overviewText';

enum ActivityFeed {
    Recent = 'recent',
    Records = 'records',
}

const FEEDS = [
    { label: 'Recent', value: ActivityFeed.Recent },
    { label: 'PRs', value: ActivityFeed.Records },
];

export function ActivitySection({
    entries,
    now,
    records,
    unitWeight,
}: {
    readonly entries: readonly ActivityEntry[];
    readonly now: Date;
    readonly records: readonly OverviewRecord[];
    readonly unitWeight: UnitWeight;
}) {
    const [feed, setFeed] = useState(ActivityFeed.Recent);
    return (
        <DashboardSection
            actions={
                <SegmentedSwitch
                    label="Activity"
                    onValueChange={setFeed}
                    options={FEEDS}
                    value={feed}
                />
            }
            title="Activity"
        >
            {feed === ActivityFeed.Recent ? (
                <RecentFeed
                    entries={entries}
                    now={now}
                    unitWeight={unitWeight}
                />
            ) : (
                <RecordFeed
                    now={now}
                    records={records}
                    unitWeight={unitWeight}
                />
            )}
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-2 border-t border-line-faint pt-3.5">
                <DashboardLink href={routes.tradeChecklist.journal} isOutside>
                    Journal
                </DashboardLink>
                <DashboardLink href={routes.lifting.history} isOutside>
                    Lifting history
                </DashboardLink>
                <DashboardLink
                    href={routes.propCalculator.accounts.ledger}
                    isOutside
                >
                    Ledger
                </DashboardLink>
            </div>
        </DashboardSection>
    );
}

function activityKey(entry: ActivityEntry): string {
    switch (entry.kind) {
        case ActivityKind.Assessment: {
            return entry.assessment.id;
        }
        case ActivityKind.Payout: {
            return entry.id;
        }
        case ActivityKind.Record: {
            return entry.record.id;
        }
        case ActivityKind.Workout: {
            return entry.workout.id;
        }
    }
}

function ActivityRow({
    entry,
    now,
    unitWeight,
}: {
    readonly entry: ActivityEntry;
    readonly now: Date;
    readonly unitWeight: UnitWeight;
}) {
    switch (entry.kind) {
        case ActivityKind.Assessment: {
            return (
                <DashboardRow
                    detail={assessmentDetail(entry.assessment)}
                    end={relativeDayLabel(entry.at, now)}
                    href={routes.tradeChecklist.journal}
                    icon={ListChecks}
                    title={`Assessment graded ${entry.assessment.grade}`}
                />
            );
        }
        case ActivityKind.Payout: {
            return (
                <DashboardRow
                    detail={entry.accountLabel}
                    end={relativeDayLabel(entry.paidOn, now)}
                    href={routes.propCalculator.accounts.ledger}
                    icon={Wallet}
                    title="Payout received"
                />
            );
        }
        case ActivityKind.Record: {
            return (
                <RecordRow
                    now={now}
                    record={entry.record}
                    title={`${entry.record.exerciseName} PR`}
                    unitWeight={unitWeight}
                />
            );
        }
        case ActivityKind.Workout: {
            return (
                <DashboardRow
                    detail={workoutDetail(entry.workout)}
                    end={relativeDayLabel(entry.at, now)}
                    href={routes.lifting.workout(entry.workout.id)}
                    icon={Dumbbell}
                    title={entry.workout.name}
                />
            );
        }
    }
}

function assessmentDetail({ followedPlan }: OverviewAssessment): string {
    if (followedPlan === null) return 'Outcome recorded';
    return followedPlan ? 'Followed the plan' : 'Deviated from the plan';
}

function RecentFeed({
    entries,
    now,
    unitWeight,
}: {
    readonly entries: readonly ActivityEntry[];
    readonly now: Date;
    readonly unitWeight: UnitWeight;
}) {
    return entries.length === 0 ? (
        <OverviewEmpty
            description="Trades, workouts and payouts show up here."
            icon={History}
            title="No activity yet"
        />
    ) : (
        entries.map((entry) => (
            <ActivityRow
                entry={entry}
                key={activityKey(entry)}
                now={now}
                unitWeight={unitWeight}
            />
        ))
    );
}

function recordDetail(
    { reps, weightKg }: OverviewRecord,
    unitWeight: UnitWeight,
): string {
    const weight =
        weightKg === null ? null : WeightUnit.format(weightKg, unitWeight);
    if (reps === null) return weight ?? 'Personal record';
    const repsText = formatCountOf(reps, 'rep');
    return weight === null ? repsText : `${weight} for ${repsText}`;
}

function RecordFeed({
    now,
    records,
    unitWeight,
}: {
    readonly now: Date;
    readonly records: readonly OverviewRecord[];
    readonly unitWeight: UnitWeight;
}) {
    return records.length === 0 ? (
        <OverviewEmpty
            description="Your personal records show up here."
            icon={Trophy}
            title="No PRs yet"
        />
    ) : (
        records.map((record) => (
            <RecordRow
                key={record.id}
                now={now}
                record={record}
                title={record.exerciseName}
                unitWeight={unitWeight}
            />
        ))
    );
}

function RecordRow({
    now,
    record,
    title,
    unitWeight,
}: {
    readonly now: Date;
    readonly record: OverviewRecord;
    readonly title: string;
    readonly unitWeight: UnitWeight;
}) {
    return (
        <DashboardRow
            detail={recordDetail(record, unitWeight)}
            end={relativeDayLabel(record.achievedAt, now)}
            href={routes.lifting.exercise(record.exerciseSlug)}
            icon={Trophy}
            title={title}
        />
    );
}

function workoutDetail(workout: OverviewWorkout): string {
    const sets = formatCountOf(workout.setCount, 'set');
    const seconds = WorkoutDuration.seconds(workout);
    return seconds === null
        ? sets
        : `${sets}, ${DurationFormat.seconds(seconds)}`;
}
