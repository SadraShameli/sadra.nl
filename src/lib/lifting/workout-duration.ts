import { type MessageKey, type TextContext } from '~/lib/i18n/Translator';

const SECONDS_PER_MINUTE = 60;
const MS_PER_SECOND = 1000;

export const WorkoutDurationBucket = {
    From15To60: '15-60',
    From60To120: '60-120',
    Over120: 'over-120',
    Under15: 'under-15',
} as const;

export type WorkoutDurationBucket =
    (typeof WorkoutDurationBucket)[keyof typeof WorkoutDurationBucket];

export interface WorkoutDurationBucketDefinition {
    label: MessageKey<'lifting.labels.durations'>;
    range: WorkoutDurationRange;
    value: WorkoutDurationBucket;
}

export interface WorkoutDurationOption {
    readonly label: string;
    readonly value: WorkoutDurationBucket;
}

export type WorkoutDurationRange = readonly [number, number];

export interface WorkoutTiming {
    endedAt: Date | null | string;
    startedAt: Date | string;
}

export const WORKOUT_DURATION_BUCKETS: readonly WorkoutDurationBucketDefinition[] =
    [
        {
            label: 'under15',
            range: [0, 15 * SECONDS_PER_MINUTE - 1],
            value: WorkoutDurationBucket.Under15,
        },
        {
            label: 'from15To60',
            range: [15 * SECONDS_PER_MINUTE, 60 * SECONDS_PER_MINUTE - 1],
            value: WorkoutDurationBucket.From15To60,
        },
        {
            label: 'from60To120',
            range: [60 * SECONDS_PER_MINUTE, 120 * SECONDS_PER_MINUTE - 1],
            value: WorkoutDurationBucket.From60To120,
        },
        {
            label: 'over120',
            range: [120 * SECONDS_PER_MINUTE, Infinity],
            value: WorkoutDurationBucket.Over120,
        },
    ];

export const WorkoutDuration = {
    bucketForFilterValue(
        filterValue: unknown,
    ): undefined | WorkoutDurationBucketDefinition {
        if (!Array.isArray(filterValue)) return undefined;
        const bounds: readonly unknown[] = filterValue;
        const [min, max] = bounds;
        return WORKOUT_DURATION_BUCKETS.find(
            (bucket) => bucket.range[0] === min && bucket.range[1] === max,
        );
    },

    bucketForValue(
        value: string | undefined,
    ): undefined | WorkoutDurationBucketDefinition {
        return WORKOUT_DURATION_BUCKETS.find(
            (bucket) => bucket.value === value,
        );
    },

    options({
        t,
    }: Pick<TextContext<'lifting'>, 't'>): readonly WorkoutDurationOption[] {
        return WORKOUT_DURATION_BUCKETS.map(({ label, value }) => ({
            label: t(`labels.durations.${label}`),
            value,
        }));
    },

    seconds(workout: WorkoutTiming): null | number {
        return workout.endedAt
            ? Math.round(
                  (new Date(workout.endedAt).getTime() -
                      new Date(workout.startedAt).getTime()) /
                      MS_PER_SECOND,
              )
            : null;
    },
};
