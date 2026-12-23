import { format } from 'date-fns';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';

import { RecordingCreatedEmail } from '~/lib/email';
import { errorText } from '~/lib/i18n/ErrorText';
import { localeFromHeaders } from '~/lib/i18n/requestLocale';
import { textIn } from '~/lib/i18n/textIn';
import { scheduleFanOut } from '~/lib/notify';
import { recordingRenameSchema } from '~/lib/schemas/sensor-hub';
import {
    adminProcedure,
    type ContextType,
    createTRPCRouter,
    deviceProcedure,
    publicProcedure,
} from '~/server/api/trpc';
import { type Result } from '~/server/api/types/types';
import {
    recordingCreateProperties,
    recordingProperties,
} from '~/server/api/types/zod';
import { location, recording } from '~/server/db/schemas/iot';
import { applyAudioFilters } from '~/server/helpers/audio';

const idInputSchema = z.object({ id: z.number().int().positive() });
const recordingAdminInputSchema = z.object({
    deviceId: z.number().int().positive(),
    fileBase64: z.string().min(1).max(50_000_000),
    fileName: z.string().min(1).max(256).optional(),
});
const recordingListAdminInputSchema = z
    .object({
        device_id: z.number().int().positive().optional(),
        limit: z.number().int().min(1).max(200).default(100),
        location_id: z.number().int().positive().optional(),
        offset: z.number().int().nonnegative().default(0),
    })
    .optional();

async function getRecording(
    input: z.infer<typeof recordingProperties>,
    context: ContextType,
): Promise<Result<typeof recording.$inferSelect>> {
    const result = await context.db.query.recording.findFirst({
        where: (recording) => eq(recording.id, input.id),
    });

    return result
        ? { data: result }
        : {
              error: `Recording id ${input.id} not found`,
              status: 404,
          };
}

function getRecordingFileName(date: Date) {
    return `${format(date, 'MMM d, y - HH.mm')}.wav`;
}

async function getRecordingNoFile(
    input: z.infer<typeof recordingProperties>,
    context: ContextType,
) {
    return await context.db.query.recording.findFirst({
        columns: {
            created_at: true,
            device_id: true,
            duration_seconds: true,
            file_name: true,
            id: true,
            location_id: true,
        },
        where: (recording) => eq(recording.id, input.id),
    });
}

async function getRecordingsNoFile(context: ContextType) {
    return await context.db.query.recording.findMany({
        columns: {
            created_at: true,
            device_id: true,
            duration_seconds: true,
            file_name: true,
            id: true,
            location_id: true,
        },
        orderBy: (recording) => desc(recording.id),
    });
}

export const recordingsRouter = createTRPCRouter({
    createAdmin: adminProcedure
        .input(recordingAdminInputSchema)
        .mutation(async ({ ctx, input }) => {
            const development = await ctx.db.query.device.findFirst({
                columns: { id: true, location_id: true, name: true },
                where: (d) => eq(d.id, input.deviceId),
            });
            if (!development)
                throw new Error(
                    errorText('sensorHub.deviceNotFoundById', {
                        id: String(input.deviceId),
                    }),
                );
            const buffer = Buffer.from(input.fileBase64, 'base64');
            const { durationSeconds } = applyAudioFilters(buffer);
            if (durationSeconds === null) {
                throw new Error(errorText('sensorHub.wavUnreadable'));
            }
            const fileName = input.fileName ?? getRecordingFileName(new Date());
            const [row] = await ctx.db
                .insert(recording)
                .values({
                    device_id: development.id,
                    duration_seconds: durationSeconds,
                    file: buffer,
                    file_name: fileName,
                    location_id: development.location_id,
                })
                .returning({ id: recording.id });
            return { id: row?.id };
        }),

    createRecording: deviceProcedure
        .input(recordingCreateProperties)
        .mutation(async ({ ctx, input }) => {
            if (input.device.device_id !== ctx.device.device_id) {
                return {
                    error: 'Token does not match the device in the payload',
                    status: 403,
                };
            }

            const { buffer: file, durationSeconds } = applyAudioFilters(
                input.recording,
            );
            const fileName = getRecordingFileName(new Date());

            const q = ctx.db.insert(recording).values({
                device_id: ctx.device.id,
                duration_seconds: durationSeconds,
                file,
                file_name: fileName,
                location_id: ctx.device.location_id,
            });
            await q;

            const [loc] = await ctx.db
                .select({ name: location.name })
                .from(location)
                .where(eq(location.id, ctx.device.location_id))
                .limit(1);

            const text = textIn(localeFromHeaders(ctx.headers), 'email');
            scheduleFanOut(
                'recording_created',
                (to) =>
                    new RecordingCreatedEmail(text, to, {
                        deviceName: ctx.device.name,
                        durationSeconds,
                        fileName,
                        locationName: loc?.name ?? undefined,
                    }),
                'recording.notify',
            );

            return { status: 201 };
        }),

    delete: adminProcedure
        .input(idInputSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db.delete(recording).where(eq(recording.id, input.id));
            return { ok: true };
        }),

    getRecording: publicProcedure
        .input(recordingProperties)
        .query(async ({ ctx, input }) => {
            return await getRecording(input, ctx);
        }),

    getRecordingNoFile: publicProcedure
        .input(recordingProperties)
        .query(async ({ ctx, input }) => {
            return await getRecordingNoFile(input, ctx);
        }),

    getRecordings: publicProcedure.query(async ({ ctx }) => {
        const recordings = await ctx.db.query.recording.findMany({
            columns: {
                created_at: true,
                device_id: true,
                file_name: true,
                id: true,
                location_id: true,
            },
        });
        return { data: recordings };
    }),

    getRecordingsNoFile: publicProcedure.query(async ({ ctx }) => {
        return await getRecordingsNoFile(ctx);
    }),

    listAdmin: adminProcedure
        .input(recordingListAdminInputSchema)
        .query(async ({ ctx, input }) => {
            const limit = input?.limit ?? 100;
            const offset = input?.offset ?? 0;
            return await ctx.db.query.recording.findMany({
                columns: {
                    created_at: true,
                    device_id: true,
                    duration_seconds: true,
                    file_name: true,
                    id: true,
                    location_id: true,
                },
                limit,
                offset,
                orderBy: (r) => desc(r.id),
                where: (r, { and: andOp, eq: eqOp }) =>
                    andOp(
                        input?.location_id
                            ? eqOp(r.location_id, input.location_id)
                            : undefined,
                        input?.device_id
                            ? eqOp(r.device_id, input.device_id)
                            : undefined,
                    ),
            });
        }),

    rename: adminProcedure
        .input(recordingRenameSchema)
        .mutation(async ({ ctx, input }) => {
            await ctx.db
                .update(recording)
                .set({ file_name: input.file_name })
                .where(eq(recording.id, input.id));
            return { ok: true };
        }),
});
