import { TRPCError } from '@trpc/server';
import { and, asc, eq, lt, max, sql } from 'drizzle-orm';
import { z } from 'zod';

import { DeviceCreatedEmail } from '~/lib/email';
import { errorText } from '~/lib/i18n/ErrorText';
import { scheduleFanOut } from '~/lib/notify';
import {
    deviceCreateSchema,
    deviceUpdateSchema,
} from '~/lib/schemas/sensor-hub';
import { deviceSignalAt } from '~/lib/sensors/DeviceSignal';
import {
    adminProcedure,
    type ContextType,
    createTRPCRouter,
    protectedProcedure,
    publicProcedure,
} from '~/server/api/trpc';
import {
    type GetDeviceProperties,
    type Result,
} from '~/server/api/types/types';
import {
    deviceProperties,
    deviceReadingsProperties,
    deviceRecordingsProperties,
    type PublicDevice,
    publicDeviceColumns,
    type PublicRecording,
    serialIdSchema,
} from '~/server/api/types/zod';
import { device, location, reading, recording } from '~/server/db/schemas/iot';
import { generateDeviceToken } from '~/server/helpers/device-token';

import { findPublicRecordings } from './recording';
import { getSensor } from './sensor';

const idInputSchema = z.object({ id: serialIdSchema });

async function getDevice(
    input: z.infer<typeof deviceProperties>,
    context: ContextType,
): Promise<Result<GetDeviceProperties>> {
    const result = await context.db.query.device.findFirst({
        columns: publicDeviceColumns,
        where: (device) => eq(device.device_id, input.device_id),
    });

    if (!result)
        return {
            error: `Device id ${input.device_id} not found`,
            status: 404,
        };

    const sensorRows = await context.db.query.sensorsToDevices.findMany({
        where: (row) => eq(row.device_id, result.id),
    });
    const sensors = sensorRows.map((sensor) => sensor.sensor_id);

    return { data: { ...result, sensors: sensors } };
}

function storedDate(value: string): Date | null {
    return new Date(value);
}

export const deviceRouter = createTRPCRouter({
    create: adminProcedure
        .input(deviceCreateSchema)
        .mutation(async ({ ctx, input }) => {
            const [loc] = await ctx.db
                .select({ id: location.id, name: location.name })
                .from(location)
                .where(eq(location.id, input.location_id))
                .limit(1);
            if (!loc) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('sensorHub.locationNotFound'),
                });
            }
            const [inserted] = await ctx.db
                .insert(device)
                .values({
                    device_id: input.device_id,
                    location_id: input.location_id,
                    loudness_threshold: input.loudness_threshold,
                    name: input.name,
                    register_interval: input.register_interval,
                })
                .returning({ id: device.id });

            scheduleFanOut(
                'device_created',
                (text, to) =>
                    new DeviceCreatedEmail(text, to, {
                        deviceId: input.device_id,
                        deviceName: input.name,
                        locationName: loc.name,
                    }),
                'device.notify',
            );

            return { id: inserted?.id };
        }),

    delete: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db.delete(device).where(eq(device.id, input.id));
            return { ok: true };
        }),

    getDevice: publicProcedure
        .input(deviceProperties)
        .query(async ({ ctx, input }) => {
            return await getDevice(input, ctx);
        }),

    getDeviceReadings: publicProcedure
        .input(deviceReadingsProperties)
        .query(async ({ ctx, input }) => {
            const device = await getDevice(
                { device_id: input.device.device_id },
                ctx,
            );

            if (!device.data) {
                return device;
            }

            if (input.sensor_id) {
                const sensor = await getSensor({ id: input.sensor_id }, ctx);
                if (!sensor.data) {
                    return sensor;
                }
            }

            const readings = await ctx.db.query.reading.findMany({
                columns: { created_at: true, value: true },
                limit: input.limit,
                orderBy: (reading, { desc }) => [desc(reading.id)],
                where: (reading) =>
                    and(
                        device.data
                            ? eq(reading.device_id, device.data.id)
                            : undefined,
                        input.sensor_id
                            ? eq(reading.sensor_id, input.sensor_id)
                            : undefined,
                        input.cursor ? lt(reading.id, input.cursor) : undefined,
                    ),
            });

            const readingsRecord: [string, number][] = readings.map(
                (reading) => [
                    `${reading.created_at.getHours()}:${reading.created_at.getMinutes()}`,
                    reading.value,
                ],
            );

            return { data: readingsRecord };
        }),

    getDeviceRecordings: protectedProcedure
        .input(deviceRecordingsProperties)
        .query(async ({ ctx, input }): Promise<Result<PublicRecording[]>> => {
            const device = await getDevice(
                { device_id: input.device.device_id },
                ctx,
            );

            if (!device.data) {
                return { error: device.error, status: device.status };
            }

            return {
                data: await findPublicRecordings(
                    ctx,
                    input,
                    eq(recording.device_id, device.data.id),
                ),
            };
        }),

    getDevices: protectedProcedure.query(
        async ({ ctx }): Promise<{ data: PublicDevice[] }> => {
            return {
                data: await ctx.db.query.device.findMany({
                    columns: publicDeviceColumns,
                }),
            };
        },
    ),

    issueToken: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            const { hash, token } = await generateDeviceToken();
            const [row] = await ctx.db
                .update(device)
                .set({
                    token_created_at: new Date(),
                    token_hash: hash,
                    token_revoked_at: null,
                })
                .where(eq(device.id, input.id))
                .returning({ id: device.id });
            if (!row) {
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('sensorHub.deviceNotFound'),
                });
            }
            return { token };
        }),

    listAdmin: adminProcedure.query(async ({ ctx }) => {
        const lastReadingAt = ctx.db
            .select({ at: max(reading.created_at) })
            .from(reading)
            .where(eq(reading.device_id, device.id));
        const lastRecordingAt = ctx.db
            .select({ at: max(recording.created_at) })
            .from(recording)
            .where(eq(recording.device_id, device.id));
        const rows = await ctx.db
            .select({
                created_at: device.created_at,
                device_id: device.device_id,
                has_token: sql<boolean>`${device.token_hash} is not null`,
                id: device.id,
                last_sent_at:
                    sql`greatest(${lastReadingAt}, ${lastRecordingAt})`
                        .mapWith(storedDate)
                        .as('last_sent_at'),
                location_id: device.location_id,
                loudness_threshold: device.loudness_threshold,
                name: device.name,
                register_interval: device.register_interval,
                token_created_at: device.token_created_at,
                token_revoked_at: device.token_revoked_at,
            })
            .from(device)
            .orderBy(asc(device.location_id), asc(device.device_id));
        const now = new Date();
        return rows.map((row) => ({
            ...row,
            signal: deviceSignalAt(now, {
                lastSentAt: row.last_sent_at,
                registerIntervalSeconds: row.register_interval,
            }),
        }));
    }),

    revokeToken: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .update(device)
                .set({ token_revoked_at: new Date() })
                .where(eq(device.id, input.id));
            return { ok: true };
        }),

    update: adminProcedure
        .input(deviceUpdateSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, ...rest } = input;
            await ctx.db.update(device).set(rest).where(eq(device.id, id));
            return { ok: true };
        }),
});
