import { TRPCError } from '@trpc/server';
import { asc, eq, exists, getTableColumns } from 'drizzle-orm';
import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    sensorCreateSchema,
    sensorUpdateSchema,
} from '~/lib/schemas/sensor-hub';
import {
    adminProcedure,
    type ContextType,
    createTRPCRouter,
    publicProcedure,
} from '~/server/api/trpc';
import { type Result } from '~/server/api/types/types';
import {
    publicSensorColumns,
    sensorProperties,
    serialIdSchema,
} from '~/server/api/types/zod';
import { reading, sensor, sensorsToDevices } from '~/server/db/schemas/iot';

const idInputSchema = z.object({ id: serialIdSchema });
const deviceSensorsInputSchema = z.object({
    deviceId: serialIdSchema,
    sensorIds: z.array(serialIdSchema),
});

export async function getSensor(
    input: z.infer<typeof sensorProperties>,
    context: ContextType,
): Promise<Result<typeof sensor.$inferSelect>> {
    const result = await context.db.query.sensor.findFirst({
        columns: publicSensorColumns,
        where: (sensor, { eq }) => eq(sensor.id, input.id),
    });

    return result
        ? { data: result }
        : {
              error: `Sensor id ${input.id} not found`,
              status: 404,
          };
}

async function assertUnitExists(
    context: ContextType,
    value: string,
): Promise<void> {
    const found = await context.db.query.sensorUnit.findFirst({
        columns: { id: true },
        where: (u, { eq: equals }) => equals(u.value, value),
    });
    if (!found) {
        throw new TRPCError({
            code: 'BAD_REQUEST',
            message: errorText('sensorHub.unitUnknown', { unit: value }),
        });
    }
}

async function getSensors(
    context: ContextType,
): Promise<Result<(typeof sensor.$inferSelect)[]>> {
    const sensors = await context.db.query.sensor.findMany({
        columns: publicSensorColumns,
    });
    return { data: sensors };
}

export const sensorRouter = createTRPCRouter({
    create: adminProcedure
        .input(sensorCreateSchema)
        .mutation(async ({ ctx, input }) => {
            await assertUnitExists(ctx, input.unit);
            const [inserted] = await ctx.db
                .insert(sensor)
                .values(input)
                .returning({ id: sensor.id });
            return { id: inserted?.id };
        }),

    delete: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db.transaction(async (transaction) => {
                await transaction
                    .delete(sensorsToDevices)
                    .where(eq(sensorsToDevices.sensor_id, input.id));
                await transaction.delete(sensor).where(eq(sensor.id, input.id));
            });
            return { ok: true };
        }),

    getSensor: publicProcedure
        .input(sensorProperties)
        .query(async ({ ctx, input }) => {
            return await getSensor(input, ctx);
        }),

    getSensors: publicProcedure.query(async ({ ctx }) => {
        return getSensors(ctx);
    }),

    listAdmin: adminProcedure.query(async ({ ctx }) => {
        const readings = ctx.db
            .select({ id: reading.id })
            .from(reading)
            .where(eq(reading.sensor_id, sensor.id));
        return await ctx.db
            .select({
                ...getTableColumns(sensor),
                has_data: exists(readings).mapWith(Boolean).as('has_data'),
            })
            .from(sensor)
            .orderBy(asc(sensor.name));
    }),

    listDeviceMappings: adminProcedure.query(async ({ ctx }) => {
        return await ctx.db
            .select({
                device_id: sensorsToDevices.device_id,
                sensor_id: sensorsToDevices.sensor_id,
            })
            .from(sensorsToDevices);
    }),

    setDeviceSensors: adminProcedure
        .input(deviceSensorsInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db.transaction(async (transaction) => {
                await transaction
                    .delete(sensorsToDevices)
                    .where(eq(sensorsToDevices.device_id, input.deviceId));
                if (input.sensorIds.length > 0) {
                    await transaction.insert(sensorsToDevices).values(
                        input.sensorIds.map((sensor_id) => ({
                            device_id: input.deviceId,
                            sensor_id,
                        })),
                    );
                }
            });
            return { ok: true };
        }),

    update: adminProcedure
        .input(sensorUpdateSchema)
        .mutation(async ({ ctx, input }) => {
            await assertUnitExists(ctx, input.unit);
            const { id, ...rest } = input;
            await ctx.db.update(sensor).set(rest).where(eq(sensor.id, id));
            return { ok: true };
        }),
});
