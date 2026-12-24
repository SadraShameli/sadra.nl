'use client';

import { Dumbbell, History, ListChecks, Trophy, Wallet } from 'lucide-react';
import { useTranslations } from 'next-intl';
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
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat, WeightUnit } from '~/lib/lifting/format';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { routes } from '~/lib/site/routes';

import { OverviewEmpty } from './OverviewEmpty';
import { relativeDayLabel } from './overviewText';

enum ActivityFeed {
    Recent = 'recent',
    Records = 'records',
}

const FEED_ORDER = [ActivityFeed.Recent, ActivityFeed.Records] as const;

type OverviewText = TextContext<'profile.overview'>;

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
    const t = useTranslations('profile.overview.activity');
    const [feed, setFeed] = useState(ActivityFeed.Recent);
    return (
        <DashboardSection
            actions={
                <SegmentedSwitch
                    label={t('title')}
                    onValueChange={setFeed}
                    options={FEED_ORDER.map((value) => ({
                        label: t(`feeds.${value}`),
                        value,
                    }))}
                    value={feed}
                />
            }
            title={t('title')}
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
                    {t('journal')}
                </DashboardLink>
                <DashboardLink href={routes.lifting.history} isOutside>
                    {t('liftingHistory')}
                </DashboardLink>
                <DashboardLink
                    href={routes.propCalculator.accounts.ledger}
                    isOutside
                >
                    {t('ledger')}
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
    const text = useText('profile.overview');
    const { t } = text;
    switch (entry.kind) {
        case ActivityKind.Assessment: {
            return (
                <DashboardRow
                    detail={assessmentDetail(text, entry.assessment)}
                    end={relativeDayLabel(text, entry.at, now)}
                    href={routes.tradeChecklist.journal}
                    icon={ListChecks}
                    title={t('activity.assessmentGraded', {
                        grade: entry.assessment.grade,
                    })}
                />
            );
        }
        case ActivityKind.Payout: {
            return (
                <DashboardRow
                    detail={entry.accountLabel}
                    end={relativeDayLabel(text, entry.paidOn, now)}
                    href={routes.propCalculator.accounts.ledger}
                    icon={Wallet}
                    title={t('activity.payoutReceived')}
                />
            );
        }
        case ActivityKind.Record: {
            return (
                <RecordRow
                    now={now}
                    record={entry.record}
                    title={t('activity.exerciseRecord', {
                        exercise: entry.record.exerciseName,
                    })}
                    unitWeight={unitWeight}
                />
            );
        }
        case ActivityKind.Workout: {
            return (
                <DashboardRow
                    detail={workoutDetail(text, entry.workout)}
                    end={relativeDayLabel(text, entry.at, now)}
                    href={routes.lifting.workout(entry.workout.id)}
                    icon={Dumbbell}
                    title={entry.workout.name}
                />
            );
        }
    }
}

function assessmentDetail(
    { t }: OverviewText,
    { followedPlan }: OverviewAssessment,
): string {
    if (followedPlan === null) return t('activity.outcomeRecorded');
    return t(
        followedPlan ? 'activity.followedPlan' : 'activity.deviatedFromPlan',
    );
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
    const t = useTranslations('profile.overview.activity');
    return entries.length === 0 ? (
        <OverviewEmpty
            description={t('emptyHint')}
            icon={History}
            title={t('emptyTitle')}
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
    { format, t }: OverviewText,
    { reps, weightKg }: OverviewRecord,
    unitWeight: UnitWeight,
): string {
    const weight =
        weightKg === null
            ? null
            : WeightUnit.format(format, weightKg, unitWeight);
    if (reps === null) return weight ?? t('activity.personalRecord');
    return weight === null
        ? t('activity.reps', { count: reps })
        : t('activity.weightForReps', { count: reps, weight });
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
    const t = useTranslations('profile.overview.activity');
    return records.length === 0 ? (
        <OverviewEmpty
            description={t('noRecordsHint')}
            icon={Trophy}
            title={t('noRecords')}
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
    const text = useText('profile.overview');
    return (
        <DashboardRow
            detail={recordDetail(text, record, unitWeight)}
            end={relativeDayLabel(text, record.achievedAt, now)}
            href={routes.lifting.exercise(record.exerciseSlug)}
            icon={Trophy}
            title={title}
        />
    );
}

function workoutDetail(
    { format, t }: OverviewText,
    workout: OverviewWorkout,
): string {
    const count = workout.setCount;
    const seconds = WorkoutDuration.seconds(workout);
    return seconds === null
        ? t('sets', { count })
        : t('activity.setsAndDuration', {
              count,
              duration: DurationFormat.seconds(format, seconds),
          });
}
