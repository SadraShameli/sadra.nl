import {
    and,
    asc,
    desc,
    eq,
    exists,
    getTableColumns,
    gte,
    lt,
    sql,
} from 'drizzle-orm';
import { z } from 'zod';

import { LocationCreatedEmail } from '~/lib/email';
import { scheduleFanOut } from '~/lib/notify';
import {
    locationCreateSchema,
    locationUpdateSchema,
} from '~/lib/schemas/sensor-hub';
import {
    adminProcedure,
    type ContextType,
    createTRPCRouter,
    protectedProcedure,
    publicProcedure,
} from '~/server/api/trpc';
import { type Result } from '~/server/api/types/types';
import {
    locationProperties,
    locationReadingsProperties,
    locationRecordingsProperties,
    type PublicDevice,
    publicDeviceColumns,
    publicLocationColumns,
    publicReadingColumns,
    type PublicRecording,
    serialIdSchema,
} from '~/server/api/types/zod';
import { location, reading, recording } from '~/server/db/schemas/iot';

import { findPublicRecordings } from './recording';
import { getSensor } from './sensor';

const idInputSchema = z.object({ id: serialIdSchema });

async function getLocation(
    input: z.infer<typeof locationProperties>,
    context: ContextType,
): Promise<Result<typeof location.$inferSelect>> {
    const result = await context.db.query.location.findFirst({
        columns: publicLocationColumns,
        where: (location) => eq(location.location_id, input.location_id),
    });

    return result
        ? { data: result }
        : {
              error: `Location id ${input.location_id} not found`,
              status: 404,
          };
}

export const locationRouter = createTRPCRouter({
    create: adminProcedure
        .input(locationCreateSchema)
        .mutation(async ({ ctx, input }) => {
            const [inserted] = await ctx.db
                .insert(location)
                .values(input)
                .returning({ id: location.id });
            scheduleFanOut(
                'location_created',
                (text, to) =>
                    new LocationCreatedEmail(text, to, {
                        locationId: input.location_id,
                        locationName: input.name,
                    }),
                'location.notify',
            );
            return { id: inserted?.id };
        }),

    delete: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db.delete(location).where(eq(location.id, input.id));
            return { ok: true };
        }),

    getLocation: publicProcedure
        .input(locationProperties)
        .query(async ({ ctx, input }) => {
            return await getLocation(input, ctx);
        }),

    getLocationDevices: publicProcedure
        .input(locationProperties)
        .query(async ({ ctx, input }) => {
            const location = await getLocation(input, ctx);
            if (!location.data) {
                return location;
            }

            const devices: PublicDevice[] = await ctx.db.query.device.findMany({
                columns: publicDeviceColumns,
                where: (device) =>
                    location.data
                        ? eq(device.location_id, location.data.id)
                        : undefined,
            });

            return { data: devices };
        }),

    getLocationReadings: publicProcedure
        .input(locationReadingsProperties)
        .query(async ({ ctx, input }) => {
            const location = await getLocation(
                { location_id: input.location.location_id },
                ctx,
            );

            if (!location.data) {
                return location;
            }

            if (input.sensor_id) {
                const sensor = await getSensor({ id: input.sensor_id }, ctx);
                if (!sensor.data) {
                    return { error: sensor.error, status: sensor.status };
                }
            }

            const readings = await ctx.db.query.reading.findMany({
                columns: publicReadingColumns,
                limit: input.limit,
                orderBy: (reading, { desc }) => [desc(reading.id)],
                where: (reading) =>
                    and(
                        location.data
                            ? eq(reading.location_id, location.data.id)
                            : undefined,
                        input.sensor_id
                            ? eq(reading.sensor_id, input.sensor_id)
                            : undefined,
                        input.cursor ? lt(reading.id, input.cursor) : undefined,
                    ),
            });

            return {
                data: readings,
            };
        }),

    getLocationRecordings: protectedProcedure
        .input(locationRecordingsProperties)
        .query(async ({ ctx, input }): Promise<Result<PublicRecording[]>> => {
            const location = await getLocation(
                { location_id: input.location_id },
                ctx,
            );

            if (!location.data) {
                return { error: location.error, status: location.status };
            }

            return {
                data: await findPublicRecordings(
                    ctx,
                    input,
                    eq(recording.location_id, location.data.id),
                ),
            };
        }),

    getLocations: publicProcedure.query(async ({ ctx }) => {
        return {
            data: await ctx.db.query.location.findMany({
                columns: publicLocationColumns,
            }),
        };
    }),

    getLocationsWithReading: publicProcedure.query(async ({ ctx }) => {
        const latestReading = await ctx.db
            .select()
            .from(reading)
            .orderBy(desc(reading.id))
            .limit(1);

        const latestReadingDate = latestReading.at(-1)?.created_at;
        if (!latestReadingDate) {
            return { error: 'There are no readings' };
        }

        const period = 24;
        const sinceDate = new Date(
            latestReadingDate.getTime() - period * 60 * 60 * 1000,
        );
        const rows = await ctx.db
            .select({
                created_at: location.created_at,
                id: location.id,
                location_id: location.location_id,
                location_name: location.location_name,
                name: location.name,
            })
            .from(location)
            .innerJoin(
                reading,
                and(
                    eq(location.id, reading.location_id),
                    gte(reading.created_at, sinceDate),
                ),
            )
            .groupBy(location.id)
            .orderBy(location.id);

        return { data: rows };
    }),

    listAdmin: adminProcedure.query(async ({ ctx }) => {
        const readings = ctx.db
            .select({ id: reading.id })
            .from(reading)
            .where(eq(reading.location_id, location.id));
        const recordings = ctx.db
            .select({ id: recording.id })
            .from(recording)
            .where(eq(recording.location_id, location.id));
        return await ctx.db
            .select({
                ...getTableColumns(location),
                has_data: sql`${exists(readings)} or ${exists(recordings)}`
                    .mapWith(Boolean)
                    .as('has_data'),
            })
            .from(location)
            .orderBy(asc(location.location_id));
    }),

    update: adminProcedure
        .input(locationUpdateSchema)
        .mutation(async ({ ctx, input }) => {
            const { id, ...rest } = input;
            await ctx.db.update(location).set(rest).where(eq(location.id, id));
            return { ok: true };
        }),
});
