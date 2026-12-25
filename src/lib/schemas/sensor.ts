import { milliseconds } from 'date-fns';
import { z } from 'zod';

import type { DeviceRow, RecordingRow } from '~/lib/schemas/sensorRows';

export const serialIdSchema = z.int32().positive();

import { errorText } from '~/lib/i18n/ErrorText';

export const publicDeviceColumns = {
    device_id: true,
    id: true,
    location_id: true,
    loudness_threshold: true,
    name: true,
    register_interval: true,
} as const;
export type PublicDevice = Partial<
    Record<Exclude<keyof DeviceRow, PublicDeviceColumn>, never>
> &
    Pick<DeviceRow, PublicDeviceColumn>;
type PublicDeviceColumn = keyof typeof publicDeviceColumns;

export const publicReadingColumns = {
    created_at: true,
    device_id: true,
    id: true,
    location_id: true,
    sensor_id: true,
    value: true,
} as const;

export const publicRecordingColumns = {
    created_at: true,
    device_id: true,
    file_name: true,
    id: true,
    location_id: true,
} as const;
export type PublicRecording = Pick<
    RecordingRow,
    keyof typeof publicRecordingColumns
>;

export const publicLocationColumns = {
    created_at: true,
    id: true,
    location_id: true,
    location_name: true,
    name: true,
} as const;

export const publicSensorColumns = {
    created_at: true,
    id: true,
    name: true,
    unit: true,
} as const;

export const RECORDINGS_PAGE_MAX_LIMIT = 500;
const DEVICE_SENSORS_MAX = 32;

export const READINGS_PAGE_DEFAULT_LIMIT = 100;
export const READINGS_PAGE_MAX_LIMIT = 500;
export const READINGS_SERIES_MAX_POINTS = 10_000;
export const READINGS_SERIES_MIN_SENSOR_POINTS = 2500;

export const readingsPageProperties = z.object({
    cursor: serialIdSchema.optional(),
    limit: z
        .number()
        .int()
        .min(1)
        .max(READINGS_PAGE_MAX_LIMIT)
        .default(READINGS_PAGE_DEFAULT_LIMIT),
});

export interface ReadingsPeriod {
    readonly count: number;
    readonly unit: 'day' | 'hour' | 'month' | 'week' | 'year';
}

export const recordingsPageProperties = z.object({
    cursor: serialIdSchema.optional(),
    limit: z
        .number()
        .int()
        .min(1)
        .max(RECORDINGS_PAGE_MAX_LIMIT)
        .default(RECORDINGS_PAGE_MAX_LIMIT),
});

export const sensorProperties = z.object({
    id: serialIdSchema,
});

export const locationProperties = z.object({
    date_from: z.date().optional(),
    date_to: z.date().optional(),
    location_id: serialIdSchema,
});

export const locationRecordingsProperties = recordingsPageProperties.extend(
    locationProperties.shape,
);

export const granularitySchema = z.enum([
    'raw',
    'hour',
    'day',
    'week',
    'month',
]);
export type Granularity = z.infer<typeof granularitySchema>;

export const READINGS_SERIES_MAX_SPAN_MS: Record<Granularity, number> = {
    day: milliseconds({ years: 2 }),
    hour: milliseconds({ days: 90 }),
    month: milliseconds({ years: 10 }),
    raw: milliseconds({ days: 7 }),
    week: milliseconds({ years: 10 }),
};

export const READINGS_SERIES_LONGEST_SPAN_MS = Math.max(
    ...Object.values(READINGS_SERIES_MAX_SPAN_MS),
);

export function finestGranularityForRange(
    from: Date | undefined,
    to: Date | undefined,
): Granularity | undefined {
    return granularitySchema.options.find((granularity) =>
        isReadingsSpanWithinCap(granularity, from, to),
    );
}

export function isReadingsSpanWithinCap(
    granularity: Granularity,
    from: Date | undefined,
    to: Date | undefined,
): boolean {
    return (
        !from ||
        !to ||
        to.getTime() - from.getTime() <=
            READINGS_SERIES_MAX_SPAN_MS[granularity]
    );
}

export const readingsQueryProperties = z
    .object({
        date_from: z.date().optional(),
        date_to: z.date().optional(),
        device_id: serialIdSchema.optional(),
        granularity: granularitySchema.default('hour'),
        location_id: serialIdSchema,
    })
    .superRefine((value, context) => {
        if (
            value.date_from &&
            value.date_to &&
            value.date_to < value.date_from
        ) {
            context.addIssue({
                code: 'custom',
                message: errorText('sensorHub.endBeforeStart'),
                path: ['date_to'],
            });
            return;
        }
        if (
            !isReadingsSpanWithinCap(
                value.granularity,
                value.date_from,
                value.date_to,
            )
        ) {
            context.addIssue({
                code: 'custom',
                message: errorText('sensorHub.rangeTooLong', {
                    granularity: value.granularity,
                }),
                path: ['date_to'],
            });
        }
    });

export const locationReadingsProperties = readingsPageProperties.extend({
    location: locationProperties,
    sensor_id: serialIdSchema.optional(),
});

export const deviceProperties = z.object({
    device_id: serialIdSchema,
});

export const deviceReadingsProperties = readingsPageProperties.extend({
    device: deviceProperties,
    sensor_id: serialIdSchema.optional(),
});

export const deviceRecordingsProperties = recordingsPageProperties.extend({
    device: deviceProperties,
    sensor_id: serialIdSchema.optional(),
});

export const readingProperties = z.object({
    id: serialIdSchema,
});

const sensorKeySchema = z
    .string()
    .regex(/^[1-9]\d*$/)
    .refine((key) => serialIdSchema.safeParse(Number(key)).success, {
        error: 'Sensor id out of range',
    });

export const readingCreateProperties = z.object({
    device_id: serialIdSchema,
    sensors: z
        .record(sensorKeySchema, z.float32())
        .refine((rec) => Object.keys(rec).length, {
            error: 'No sensor provided',
        })
        .refine((rec) => Object.keys(rec).length <= DEVICE_SENSORS_MAX, {
            error: `More than ${DEVICE_SENSORS_MAX} sensors provided`,
        }),
});

export const recordingProperties = z.object({
    id: serialIdSchema,
});

export const recordingCreateProperties = z.object({
    device: deviceProperties,
    recording: z.instanceof(Buffer).refine((buffer) => buffer.length, {
        error: 'No recording provided',
    }),
});
