import { TRPCError } from '@trpc/server';
import { format } from 'date-fns';
import { and, desc, eq, lt, type SQL } from 'drizzle-orm';
import { z } from 'zod';

import { RecordingCreatedEmail } from '~/lib/email';
import { errorText } from '~/lib/i18n/ErrorText';
import { scheduleFanOut } from '~/lib/notify';
import { recordingRenameSchema } from '~/lib/schemas/sensor-hub';
import { DEVICE_MISMATCH_MESSAGE } from '~/server/api/deviceAuthentication';
import {
    adminProcedure,
    type ContextType,
    createTRPCRouter,
    deviceProcedure,
    protectedProcedure,
} from '~/server/api/trpc';
import {
    type PublicRecording,
    publicRecordingColumns,
    recordingCreateProperties,
    recordingProperties,
    recordingsPageProperties,
    serialIdSchema,
} from '~/server/api/types/zod';
import { location, recording } from '~/server/db/schemas/iot';
import { applyAudioFilters, WavFormatError } from '~/server/helpers/audio';

const idInputSchema = z.object({ id: serialIdSchema });
const recordingAdminInputSchema = z.object({
    deviceId: serialIdSchema,
    fileBase64: z.string().min(1).max(50_000_000),
    fileName: z.string().min(1).max(256).optional(),
});
const recordingListAdminInputSchema = z
    .object({
        device_id: serialIdSchema.optional(),
        limit: z.number().int().min(1).max(200).default(100),
        location_id: serialIdSchema.optional(),
        offset: z.number().int().nonnegative().default(0),
    })
    .optional();

export async function findPublicRecordings(
    context: ContextType,
    page: z.infer<typeof recordingsPageProperties>,
    scope?: SQL,
): Promise<PublicRecording[]> {
    return await context.db.query.recording.findMany({
        columns: publicRecordingColumns,
        limit: page.limit,
        orderBy: (recording) => desc(recording.id),
        where: (recording) =>
            and(scope, page.cursor ? lt(recording.id, page.cursor) : undefined),
    });
}

function filterAudio(file: Buffer): ReturnType<typeof applyAudioFilters> {
    try {
        return applyAudioFilters(file);
    } catch (error) {
        if (!(error instanceof WavFormatError)) throw error;
        throw new TRPCError({
            cause: error,
            code: 'BAD_REQUEST',
            message: error.message,
        });
    }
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

async function getRecordingsNoFile(
    page: z.infer<typeof recordingsPageProperties>,
    context: ContextType,
) {
    return await context.db.query.recording.findMany({
        columns: { ...publicRecordingColumns, duration_seconds: true },
        limit: page.limit,
        orderBy: (recording) => desc(recording.id),
        where: (recording) =>
            page.cursor ? lt(recording.id, page.cursor) : undefined,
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
                throw new TRPCError({
                    code: 'NOT_FOUND',
                    message: errorText('sensorHub.deviceNotFoundById', {
                        id: String(input.deviceId),
                    }),
                });
            const buffer = Buffer.from(input.fileBase64, 'base64');
            const { durationSeconds } = filterAudio(buffer);
            if (durationSeconds === null) {
                throw new TRPCError({
                    code: 'BAD_REQUEST',
                    message: errorText('sensorHub.wavUnreadable'),
                });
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
                    error: DEVICE_MISMATCH_MESSAGE,
                    status: 403,
                };
            }

            const { buffer: file, durationSeconds } = filterAudio(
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

            scheduleFanOut(
                'recording_created',
                (text, to) =>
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

    getRecordingNoFile: protectedProcedure
        .input(recordingProperties)
        .query(async ({ ctx, input }) => {
            return await getRecordingNoFile(input, ctx);
        }),

    getRecordings: protectedProcedure
        .input(recordingsPageProperties.prefault({}))
        .query(async ({ ctx, input }) => {
            return { data: await findPublicRecordings(ctx, input) };
        }),

    getRecordingsNoFile: protectedProcedure
        .input(recordingsPageProperties.prefault({}))
        .query(async ({ ctx, input }) => {
            return await getRecordingsNoFile(input, ctx);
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
