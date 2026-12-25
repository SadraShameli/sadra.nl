import { CalendarDays, Dumbbell, Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';

import type { UnitWeight } from '~/lib/lifting/types';

import { DashboardRow } from '~/components/dashboard';
import { Button } from '~/components/ui/button';
import { EmptyState } from '~/components/ui/empty-state';
import {
    type OverviewProgram,
    type OverviewRecord,
    type OverviewWorkout,
} from '~/lib/dashboard';
import { Link } from '~/lib/i18n/navigation';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { DurationFormat, WeightUnit } from '~/lib/lifting/format';
import { programName } from '~/lib/lifting/programs/BuiltInProgramText';
import { WorkoutDuration } from '~/lib/lifting/workout-duration';
import { routes } from '~/lib/site/routes';

import { OverviewPanel } from './OverviewPanel';
import { OverviewRows, PendingOverviewRows } from './OverviewRows';
import { relativeDayLabel } from './overviewText';

const SHOWN_WORKOUTS = 2;

type OverviewText = TextContext<'profile.overview'>;

export function LiftingPanel({
    now,
    program,
    record,
    unitWeight,
    workouts,
}: {
    readonly now: Date | null;
    readonly program: null | OverviewProgram;
    readonly record: null | OverviewRecord;
    readonly unitWeight: UnitWeight;
    readonly workouts: readonly OverviewWorkout[];
}) {
    const text = useText('profile.overview');
    const { t } = text;
    const common = useTranslations('common');
    const latest = workouts
        .filter(({ endedAt }) => endedAt !== null)
        .slice(0, SHOWN_WORKOUTS);
    const isEmpty = latest.length === 0 && record === null && program === null;
    return (
        <OverviewPanel href={routes.lifting.index} title={t('lifting.title')}>
            {now === null ? (
                <PendingOverviewRows />
            ) : isEmpty ? (
                <EmptyState
                    action={
                        <Button asChild size="sm" variant="outline">
                            <Link href={routes.lifting.log}>
                                {t('lifting.start')}
                            </Link>
                        </Button>
                    }
                    description={t('lifting.emptyHint')}
                    icon={Dumbbell}
                    title={t('lifting.emptyTitle')}
                />
            ) : (
                <OverviewRows>
                    {program !== null && (
                        <DashboardRow
                            detail={t('lifting.position', {
                                day: String(program.day),
                                week: String(program.week),
                            })}
                            end={t('lifting.next')}
                            href={routes.lifting.log}
                            icon={CalendarDays}
                            title={programName(common, program.name)}
                        />
                    )}
                    {latest.map((workout) => (
                        <DashboardRow
                            detail={workoutDetail(text, workout)}
                            end={relativeDayLabel(text, workout.startedAt, now)}
                            href={routes.lifting.workout(workout.id)}
                            icon={Dumbbell}
                            key={workout.id}
                            title={workout.name}
                        />
                    ))}
                    {record !== null && (
                        <DashboardRow
                            detail={recordDetail(text, record, unitWeight)}
                            end={relativeDayLabel(text, record.achievedAt, now)}
                            href={routes.lifting.exercise(record.exerciseSlug)}
                            icon={Trophy}
                            title={t('lifting.record', {
                                exercise: record.exerciseName,
                            })}
                        />
                    )}
                </OverviewRows>
            )}
        </OverviewPanel>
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
    if (reps === null) return weight ?? t('lifting.personalRecord');
    return weight === null
        ? t('lifting.reps', { count: reps })
        : t('lifting.weightForReps', { count: reps, weight });
}

function workoutDetail(
    { format, t }: OverviewText,
    workout: OverviewWorkout,
): string {
    const seconds = WorkoutDuration.seconds(workout);
    return seconds === null
        ? t('lifting.sets', { count: workout.setCount })
        : t('lifting.setsAndDuration', {
              count: workout.setCount,
              duration: DurationFormat.seconds(format, seconds),
          });
}
