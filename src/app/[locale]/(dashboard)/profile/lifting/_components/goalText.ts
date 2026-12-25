import { differenceInCalendarDays, parseISO } from 'date-fns';

import { type TextContext } from '~/lib/i18n/Translator';
import { MeasurementUnitConversion, WeightUnit } from '~/lib/lifting/format';
import { StreakAnalyzer } from '~/lib/lifting/math/streak';
import {
    GOAL_STATUS,
    type GoalKind,
    type GoalStatus,
    type UnitWeight,
    WEIGHT_GOAL_KINDS,
} from '~/lib/lifting/types';
import { type RouterOutputs } from '~/trpc/react';

export type GoalProgress = RouterOutputs['lifting']['goal']['progress'];
export type GoalRow = RouterOutputs['lifting']['goal']['list'][number];
export type GoalState = 'overdue' | GoalStatus;
export type GoalTraining = RouterOutputs['lifting']['analytics']['consistency'];

const STATE_RANK: Readonly<Record<GoalState, number>> = {
    achieved: 3,
    active: 1,
    failed: 4,
    overdue: 0,
    paused: 2,
};

export function currentGoalText(
    text: TextContext<'lifting'>,
    kind: GoalKind,
    value: number,
    unitWeight: UnitWeight,
): string {
    return kind === 'weekly_frequency'
        ? text.t('goals.currentFrequency', { value: text.format.number(value) })
        : goalTargetText(text, kind, value, unitWeight);
}

export function currentGoalValue(
    goal: GoalRow,
    {
        progress,
        today,
        training,
    }: {
        readonly progress: GoalProgress | undefined;
        readonly today: Date | undefined;
        readonly training: GoalTraining | undefined;
    },
): null | number {
    const best = progress?.exercises.find(
        ({ exerciseId }) => exerciseId === goal.exerciseId,
    );
    switch (goal.kind) {
        case 'bodyweight': {
            const weight = progress?.bodyweight;
            return weight &&
                MeasurementUnitConversion.canDisplay(weight.unit, 'kg')
                ? MeasurementUnitConversion.toDisplay(
                      weight.value,
                      weight.unit,
                      'kg',
                  )
                : null;
        }
        case 'onerepmax': {
            return best?.heaviestKg ?? null;
        }
        case 'rep_pr': {
            return best?.mostReps ?? null;
        }
        case 'streak': {
            return training && today
                ? new StreakAnalyzer(training.weekStart).currentStreak(
                      training.sessions,
                      today,
                  )
                : null;
        }
        case 'volume': {
            return null;
        }
        case 'weekly_frequency': {
            return training && today
                ? new StreakAnalyzer(training.weekStart).sessionsPerWeek(
                      training.sessions,
                      1,
                      today,
                  )
                : null;
        }
    }
}

export function daysUntil(targetDate: string, today: Date): number {
    return differenceInCalendarDays(parseISO(targetDate), today);
}

export function goalName(
    { t }: Pick<TextContext<'lifting'>, 't'>,
    { exerciseName, kind }: Pick<GoalRow, 'exerciseName' | 'kind'>,
): string {
    const kindName = t(`labels.goalKinds.${kind}`);
    return exerciseName === null ? kindName : `${kindName}, ${exerciseName}`;
}

export function goalStateOf(
    { status, targetDate }: Pick<GoalRow, 'status' | 'targetDate'>,
    today: Date | undefined,
): GoalState {
    return targetDate !== null &&
        today !== undefined &&
        status === GOAL_STATUS.ACTIVE &&
        daysUntil(targetDate, today) < 0
        ? 'overdue'
        : status;
}

export function goalStateRank(state: GoalState): number {
    return STATE_RANK[state];
}

export function goalStateText(
    { t }: Pick<TextContext<'lifting'>, 't'>,
    state: GoalState,
): string {
    return t(
        state === 'overdue' ? 'goals.overdue' : `labels.goalStatuses.${state}`,
    );
}

export function goalTargetText(
    { format, t }: TextContext<'lifting'>,
    kind: GoalKind,
    value: number,
    unitWeight: UnitWeight,
): string {
    if (WEIGHT_GOAL_KINDS.has(kind)) {
        return WeightUnit.format(format, value, unitWeight);
    }
    const written = format.number(value);
    if (kind === 'rep_pr') return t('goals.targetReps', { value: written });
    return t(
        kind === 'weekly_frequency'
            ? 'goals.targetWeekly'
            : 'goals.targetWeeks',
        { value: written },
    );
}
