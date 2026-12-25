import { TRPCError } from '@trpc/server';
import { milliseconds } from 'date-fns';
import {
    and,
    desc,
    eq,
    gte,
    inArray,
    lt,
    lte,
    type SQL,
    sql,
} from 'drizzle-orm';
import { z } from 'zod';

import { LoudnessAlertEmail, ReadingCreatedEmail } from '~/lib/email';
import { errorText } from '~/lib/i18n/ErrorText';
import { scheduleFanOut } from '~/lib/notify';
import { logger } from '~/lib/observability/logger';
import { type ReadingsPeriod } from '~/lib/schemas/sensor';
import { DEVICE_MISMATCH_MESSAGE } from '~/server/api/deviceAuthentication';
import {
    adminProcedure,
    type ContextType,
    createTRPCRouter,
    deviceProcedure,
    publicProcedure,
} from '~/server/api/trpc';
import {
    type GetReadingsRecord,
    type ReadingRecord,
    type Result,
} from '~/server/api/types/types';
import {
    type Granularity,
    publicReadingColumns,
    publicSensorColumns,
    readingCreateProperties,
    readingProperties,
    READINGS_SERIES_MAX_POINTS,
    READINGS_SERIES_MIN_SENSOR_POINTS,
    readingsPageProperties,
    readingsQueryProperties,
    serialIdSchema,
} from '~/server/api/types/zod';
import {
    location,
    reading,
    sensor,
    sensorsToDevices,
} from '~/server/db/schemas/iot';

const idInputSchema = z.object({ id: serialIdSchema });
const idsInputSchema = z.object({
    ids: z.array(serialIdSchema).min(1),
});
const adminReadingInputSchema = z.object({
    createdAt: z.date().optional(),
    deviceId: serialIdSchema,
    sensorId: serialIdSchema,
    value: z.number(),
});
const listAdminInputSchema = readingsPageProperties
    .omit({ cursor: true })
    .extend({
        device_id: serialIdSchema.optional(),
        location_id: serialIdSchema.optional(),
        offset: z.number().int().nonnegative().default(0),
        sensor_id: serialIdSchema.optional(),
    });
const readingsQueryInputSchema = z.union([
    readingsQueryProperties,
    z.undefined(),
]);

const ALERT_COOLDOWN_MS = 10 * 60 * 1000;
const lastAlertAt = new Map<number, number>();

async function getReading(
    input: z.infer<typeof readingProperties>,
    context: ContextType,
): Promise<Result<typeof reading.$inferSelect>> {
    const result = await context.db.query.reading.findFirst({
        columns: publicReadingColumns,
        where: (reading) => eq(reading.id, input.id),
    });

    return result
        ? { data: result }
        : {
              error: `Reading id ${input.id} not found`,
              status: 404,
          };
}

function shouldAlert(deviceId: number): boolean {
    const now = Date.now();
    const previous = lastAlertAt.get(deviceId);
    if (previous && now - previous < ALERT_COOLDOWN_MS) return false;
    lastAlertAt.set(deviceId, now);
    return true;
}

const DEFAULT_SPAN_MS: Record<Granularity, number> = {
    day: milliseconds({ days: 30 }),
    hour: milliseconds({ hours: 24 }),
    month: milliseconds({ days: 360 }),
    raw: milliseconds({ hours: 1 }),
    week: milliseconds({ weeks: 12 }),
};

const LONGEST_SPAN_IN_HOURS = 47;
const LONGEST_SPAN_IN_DAYS = 90;
const DAYS_PER_WEEK = 7;
const SHORTEST_SPAN_IN_WEEKS = 4;
const LONGEST_SPAN_IN_MONTHS = 23;

enum DeviceFilterKind {
    AllDevices = 'all-devices',
    Device = 'device',
    UnknownDevice = 'unknown-device',
}

export interface BucketedReading {
    readonly avg: number;
    readonly bucket: Date | string;
    readonly sensor_id: number;
}

type DeviceFilter =
    | { id: number; kind: DeviceFilterKind.Device }
    | { kind: DeviceFilterKind.AllDevices }
    | { kind: DeviceFilterKind.UnknownDevice };

export function readingPointOf(row: BucketedReading): ReadingRecord {
    return {
        at: new Date(row.bucket).getTime(),
        value: roundedValue(row.avg),
    };
}

function newestReadings(
    context: ContextType,
    where: SQL | undefined,
    sensorIds: number[],
) {
    const newest = context.db
        .select({
            created_at: reading.created_at,
            value: reading.value,
        })
        .from(reading)
        .where(and(where, eq(reading.sensor_id, sensor.id)))
        .orderBy(desc(reading.created_at), desc(reading.id))
        .limit(1)
        .as('newest');
    return context.db
        .select({
            created_at: newest.created_at,
            sensor_id: sensor.id,
            value: newest.value,
        })
        .from(sensor)
        .crossJoinLateral(newest)
        .where(inArray(sensor.id, sensorIds));
}

function readingsPeriodOf(spanMs: number): ReadingsPeriod {
    const hours = Math.round(spanMs / milliseconds({ hours: 1 }));
    if (hours <= LONGEST_SPAN_IN_HOURS) {
        return { count: Math.max(1, hours), unit: 'hour' };
    }
    const days = Math.round(spanMs / milliseconds({ days: 1 }));
    const weeks = days / DAYS_PER_WEEK;
    if (
        days <= LONGEST_SPAN_IN_DAYS &&
        weeks >= SHORTEST_SPAN_IN_WEEKS &&
        Number.isSafeInteger(weeks)
    ) {
        return { count: weeks, unit: 'week' };
    }
    if (days <= LONGEST_SPAN_IN_DAYS) return { count: days, unit: 'day' };
    const months = Math.round(spanMs / milliseconds({ months: 1 }));
    if (months <= LONGEST_SPAN_IN_MONTHS) {
        return { count: months, unit: 'month' };
    }
    const years = Math.round((spanMs / milliseconds({ years: 1 })) * 10) / 10;
    return { count: years, unit: 'year' };
}

async function resolveDateRange(
    input: z.infer<typeof readingsQueryProperties>,
    context: ContextType,
): Promise<{ from: Date; to: Date }> {
    const periodMs = DEFAULT_SPAN_MS[input.granularity];

    if (
        input.date_from &&
        input.date_to &&
        input.date_from.getTime() !== input.date_to.getTime()
    ) {
        return { from: input.date_from, to: input.date_to };
    }

    if (input.date_from) {
        return {
            from: input.date_from,
            to: new Date(input.date_from.getTime() + periodMs),
        };
    }

    const latest = await context.db
        .select({ created_at: reading.created_at })
        .from(reading)
        .where(eq(reading.location_id, input.location_id))
        .orderBy(desc(reading.id))
        .limit(1);

    const anchor = latest.at(-1)?.created_at ?? new Date();
    return {
        from: new Date(anchor.getTime() - periodMs),
        to: anchor,
    };
}

const NO_READINGS = 'No readings could be found';

async function assertSensorOnDevice(
    context: ContextType,
    device: { id: number; name: string },
    sensorId: number,
): Promise<void> {
    const mapping = await context.db.query.sensorsToDevices.findFirst({
        columns: { sensor_id: true },
        where: (row) =>
            and(eq(row.device_id, device.id), eq(row.sensor_id, sensorId)),
    });
    if (!mapping) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('sensorHub.sensorNotOnDevice', {
                device: device.name,
                id: String(sensorId),
            }),
        });
    }
}

function rankedBuckets(
    context: ContextType,
    where: SQL | undefined,
    granularity: Exclude<Granularity, 'raw'>,
) {
    return context.db
        .select({
            avg: sql<number>`avg(${reading.value})`.as('avg'),
            bucket: sql<string>`date_trunc(${granularity}, ${reading.created_at})`.as(
                'bucket',
            ),
            newest_rank:
                sql<number>`row_number() over (partition by ${reading.sensor_id} order by max(${reading.created_at}) desc)`.as(
                    'newest_rank',
                ),
            sensor_id: reading.sensor_id,
        })
        .from(reading)
        .where(where)
        .groupBy(sql`2`, reading.sensor_id)
        .as('ranked');
}

function rankedReadings(context: ContextType, where: SQL | undefined) {
    return context.db
        .select({
            avg: sql<number>`${reading.value}`.as('avg'),
            bucket: sql<string>`${reading.created_at}`.as('bucket'),
            newest_rank:
                sql<number>`row_number() over (partition by ${reading.sensor_id} order by ${reading.created_at} desc)`.as(
                    'newest_rank',
                ),
            sensor_id: reading.sensor_id,
        })
        .from(reading)
        .where(where)
        .as('ranked');
}

async function resolveDeviceFilter(
    locationPkId: number,
    devicePublicId: number | undefined,
    context: ContextType,
): Promise<DeviceFilter> {
    if (devicePublicId === undefined) {
        return { kind: DeviceFilterKind.AllDevices };
    }
    const found = await context.db.query.device.findFirst({
        columns: { id: true },
        where: (device) =>
            and(
                eq(device.device_id, devicePublicId),
                eq(device.location_id, locationPkId),
            ),
    });
    return found === undefined
        ? { kind: DeviceFilterKind.UnknownDevice }
        : { id: found.id, kind: DeviceFilterKind.Device };
}

function roundedValue(value: number): number {
    return Math.round(value * 100) / 100;
}

function seriesPointsPerSensor(sensorCount: number): number {
    return Math.max(
        READINGS_SERIES_MIN_SENSOR_POINTS,
        Math.floor(READINGS_SERIES_MAX_POINTS / sensorCount),
    );
}

export const readingRouter = createTRPCRouter({
    createAdmin: adminProcedure
        .input(adminReadingInputSchema)
        .mutation(async ({ ctx, input }) => {
            const development = await ctx.db.query.device.findFirst({
                columns: { id: true, location_id: true, name: true },
                where: (d) => eq(d.id, input.deviceId),
            });
            if (!development)
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('sensorHub.deviceNotFoundById', {
                        id: String(input.deviceId),
                    }),
                });
            await assertSensorOnDevice(ctx, development, input.sensorId);
            const [row] = await ctx.db
                .insert(reading)
                .values({
                    ...(input.createdAt && { created_at: input.createdAt }),
                    device_id: development.id,
                    location_id: development.location_id,
                    sensor_id: input.sensorId,
                    value: input.value,
                })
                .returning({ id: reading.id });
            return { id: row?.id };
        }),

    createReading: deviceProcedure
        .input(readingCreateProperties)
        .mutation(async ({ ctx, input }) => {
            if (input.device_id !== ctx.device.device_id) {
                return {
                    error: DEVICE_MISMATCH_MESSAGE,
                    status: 403,
                };
            }

            const requested = Object.entries(input.sensors).map(
                ([key, value]) => ({ sensorId: Number(key), value }),
            );
            const requestedIds = requested.map((entry) => entry.sensorId);
            const deviceSensors = await ctx.db
                .select({
                    id: sensor.id,
                    name: sensor.name,
                    unit: sensor.unit,
                })
                .from(sensorsToDevices)
                .innerJoin(sensor, eq(sensor.id, sensorsToDevices.sensor_id))
                .where(
                    and(
                        eq(sensorsToDevices.device_id, ctx.device.id),
                        inArray(sensorsToDevices.sensor_id, requestedIds),
                    ),
                );
            const sensorById = new Map(deviceSensors.map((s) => [s.id, s]));

            const resolved: {
                name: string;
                sensorId: number;
                unit: string;
                value: number;
            }[] = [];

            const skippedSensorIds: number[] = [];

            for (const { sensorId, value } of requested) {
                const found = sensorById.get(sensorId);
                if (!found) {
                    skippedSensorIds.push(sensorId);
                    continue;
                }
                resolved.push({
                    name: found.name,
                    sensorId,
                    unit: found.unit,
                    value,
                });
            }

            if (resolved.length === 0) {
                return {
                    error: 'No sensor in the report is set up for this device',
                    status: 403,
                };
            }
            if (skippedSensorIds.length > 0) {
                logger.warn(
                    'Skipped readings of sensors that are not set up for the device',
                    {
                        deviceId: ctx.device.device_id,
                        sensorIds: skippedSensorIds,
                    },
                );
            }

            await ctx.db.transaction(async (tx) => {
                for (const r of resolved) {
                    const q = tx.insert(reading).values({
                        device_id: ctx.device.id,
                        location_id: ctx.device.location_id,
                        sensor_id: r.sensorId,
                        value: r.value,
                    });
                    await q;
                }
            });

            const [loc] = await ctx.db
                .select({ name: location.name })
                .from(location)
                .where(eq(location.id, ctx.device.location_id))
                .limit(1);

            scheduleFanOut(
                'reading_created',
                (text, to) =>
                    new ReadingCreatedEmail(text, to, {
                        deviceName: ctx.device.name,
                        locationName: loc?.name ?? undefined,
                        sensorReadings: resolved.map((r) => ({
                            name: r.name,
                            unit: r.unit,
                            value: r.value,
                        })),
                    }),
                'reading.notify',
            );

            const threshold = ctx.device.loudness_threshold;
            if (threshold > 0) {
                const loudness = resolved.find((r) =>
                    r.name.toLowerCase().includes('loudness'),
                );
                if (
                    loudness &&
                    loudness.value > threshold &&
                    shouldAlert(ctx.device.id)
                ) {
                    scheduleFanOut(
                        'loudness_alert',
                        (text, to) =>
                            new LoudnessAlertEmail(text, to, {
                                deviceName: ctx.device.name,
                                locationName: loc?.name ?? undefined,
                                threshold,
                                value: loudness.value,
                            }),
                        'reading.alert',
                    );
                }
            }

            return { skippedSensorIds, status: 201 };
        }),

    delete: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db.delete(reading).where(eq(reading.id, input.id));
            return { ok: true };
        }),

    deleteBulk: adminProcedure
        .input(idsInputSchema)
        .mutation(async ({ ctx, input }) => {
            const result = await ctx.db
                .delete(reading)
                .where(inArray(reading.id, input.ids));
            return { deleted: result.rowCount ?? input.ids.length };
        }),

    getReading: publicProcedure
        .input(readingProperties)
        .query(async ({ ctx, input }) => {
            return await getReading(input, ctx);
        }),

    getReadings: publicProcedure
        .input(readingsPageProperties.prefault({}))
        .query(async ({ ctx, input }) => {
            return {
                data: await ctx.db.query.reading.findMany({
                    columns: publicReadingColumns,
                    limit: input.limit,
                    orderBy: (reading, { desc }) => [desc(reading.id)],
                    where: (reading) =>
                        input.cursor ? lt(reading.id, input.cursor) : undefined,
                }),
            };
        }),

    getReadingsInput: publicProcedure
        .input(readingsQueryInputSchema)
        .query(async ({ ctx, input }): Promise<Result<GetReadingsRecord[]>> => {
            if (!input) {
                return { error: NO_READINGS };
            }

            const deviceFilter = await resolveDeviceFilter(
                input.location_id,
                input.device_id,
                ctx,
            );
            if (deviceFilter.kind === DeviceFilterKind.UnknownDevice) {
                return { error: NO_READINGS };
            }
            const { from, to } = await resolveDateRange(input, ctx);

            const sourceWhere = and(
                eq(reading.location_id, input.location_id),
                deviceFilter.kind === DeviceFilterKind.Device
                    ? eq(reading.device_id, deviceFilter.id)
                    : undefined,
            );
            const baseWhere = and(
                sourceWhere,
                gte(reading.created_at, from),
                lte(reading.created_at, to),
            );

            const reporting = await ctx.db
                .selectDistinct({ sensor_id: reading.sensor_id })
                .from(reading)
                .where(baseWhere);
            if (reporting.length === 0) {
                return { error: NO_READINGS };
            }

            const pointsPerSensor = seriesPointsPerSensor(reporting.length);
            const ranked =
                input.granularity === 'raw'
                    ? rankedReadings(ctx, baseWhere)
                    : rankedBuckets(ctx, baseWhere, input.granularity);
            const rows: BucketedReading[] = await ctx.db
                .select({
                    avg: ranked.avg,
                    bucket: ranked.bucket,
                    sensor_id: ranked.sensor_id,
                })
                .from(ranked)
                .where(lte(ranked.newest_rank, pointsPerSensor + 1))
                .orderBy(ranked.bucket);

            const reportingIds = reporting.map((row) => row.sensor_id);
            const [sensors, newest] = await Promise.all([
                ctx.db.query.sensor.findMany({
                    columns: publicSensorColumns,
                    where: inArray(sensor.id, reportingIds),
                }),
                newestReadings(ctx, sourceWhere, reportingIds),
            ]);
            const newestBySensor = new Map(
                newest.map((row) => [row.sensor_id, row]),
            );

            const out: GetReadingsRecord[] = [];

            for (const s of sensors) {
                const found = rows.filter((r) => r.sensor_id === s.id);
                const sensorRows = found.slice(-pointsPerSensor);
                const points = sensorRows.map(readingPointOf);
                const latest = newestBySensor.get(s.id);
                if (latest === undefined || points.length === 0) continue;

                const isTruncated = found.length > sensorRows.length;
                const shownFrom = isTruncated
                    ? (points[0]?.at ?? from.getTime())
                    : from.getTime();
                const values = points.map(({ value }) => value);
                out.push({
                    highest: Math.max(...values),
                    is_truncated: isTruncated,
                    latestReading: {
                        at: latest.created_at.getTime(),
                        value: roundedValue(latest.value),
                    },
                    lowest: Math.min(...values),
                    period: readingsPeriodOf(to.getTime() - shownFrom),
                    readings: points,
                    sensor: s,
                });
            }

            return { data: out };
        }),

    listAdmin: adminProcedure
        .input(listAdminInputSchema)
        .query(async ({ ctx, input }) => {
            const where = and(
                input.location_id
                    ? eq(reading.location_id, input.location_id)
                    : undefined,
                input.device_id
                    ? eq(reading.device_id, input.device_id)
                    : undefined,
                input.sensor_id
                    ? eq(reading.sensor_id, input.sensor_id)
                    : undefined,
            );
            return await ctx.db
                .select()
                .from(reading)
                .where(where)
                .orderBy(desc(reading.id))
                .limit(input.limit)
                .offset(input.offset);
        }),
});
