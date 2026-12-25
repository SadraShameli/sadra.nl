import { z } from 'zod';

import { errorText } from '~/lib/i18n/ErrorText';
import {
    formChoiceIdSchema,
    formNonNegativeWholeNumberSchema,
    formNumberSchema,
    formPositiveWholeNumberSchema,
} from '~/lib/schemas/formNumber';
import { formNameSchema, formRequiredTextSchema } from '~/lib/schemas/formText';
import { serialIdSchema } from '~/lib/schemas/sensor';

const unitValueSchema = formRequiredTextSchema(32);
const sensorUnitChoiceSchema = z
    .string()
    .min(1, { error: errorText('sensorHub.pickUnit') })
    .max(32);

export const sensorUnitCreateSchema = z.object({
    value: unitValueSchema,
});
export type SensorUnitCreateInput = z.infer<typeof sensorUnitCreateSchema>;

export const sensorUnitUpdateSchema = z.object({
    id: serialIdSchema,
    value: unitValueSchema,
});
export type SensorUnitUpdateInput = z.infer<typeof sensorUnitUpdateSchema>;

export const sensorUnitIdSchema = z.object({
    id: serialIdSchema,
});

export const locationCreateSchema = z.object({
    location_id: formPositiveWholeNumberSchema(),
    location_name: formNameSchema(256),
    name: formNameSchema(256),
});
export type LocationCreateInput = z.infer<typeof locationCreateSchema>;

export const locationUpdateSchema = z.object({
    id: serialIdSchema,
    location_name: formNameSchema(256),
    name: formNameSchema(256),
});
export type LocationUpdateInput = z.infer<typeof locationUpdateSchema>;

export const deviceCreateSchema = z.object({
    device_id: formPositiveWholeNumberSchema(),
    location_id: formChoiceIdSchema(errorText('sensorHub.pickLocation')),
    loudness_threshold: formNonNegativeWholeNumberSchema(),
    name: formNameSchema(256),
    register_interval: formNonNegativeWholeNumberSchema(),
});
export type DeviceCreateInput = z.infer<typeof deviceCreateSchema>;

export const deviceUpdateSchema = z.object({
    id: serialIdSchema,
    location_id: formChoiceIdSchema(errorText('sensorHub.pickLocation')),
    loudness_threshold: formNonNegativeWholeNumberSchema(),
    name: formNameSchema(256),
    register_interval: formNonNegativeWholeNumberSchema(),
});
export type DeviceUpdateInput = z.infer<typeof deviceUpdateSchema>;

export const sensorCreateSchema = z.object({
    name: formNameSchema(256),
    unit: sensorUnitChoiceSchema,
});
export type SensorCreateInput = z.infer<typeof sensorCreateSchema>;

export const sensorUpdateSchema = z.object({
    id: serialIdSchema,
    name: formNameSchema(256),
    unit: sensorUnitChoiceSchema,
});
export type SensorUpdateInput = z.infer<typeof sensorUpdateSchema>;

export const recordingRenameSchema = z.object({
    file_name: formNameSchema(256),
    id: serialIdSchema,
});
export type RecordingRenameInput = z.infer<typeof recordingRenameSchema>;

export const readingCreateAdminSchema = z.object({
    deviceId: formChoiceIdSchema(errorText('sensorHub.pickDevice')),
    sensorId: formChoiceIdSchema(errorText('sensorHub.pickSensor')),
    value: formNumberSchema(),
});
export type ReadingCreateAdminInput = z.infer<typeof readingCreateAdminSchema>;

export const recordingCreateAdminSchema = z.object({
    deviceId: formChoiceIdSchema(errorText('sensorHub.pickDevice')),
    fileBase64: z
        .string()
        .min(1, { error: errorText('sensorHub.pickFile') })
        .max(50_000_000),
    fileName: z.string().min(1).max(256),
});
export type RecordingCreateAdminInput = z.infer<
    typeof recordingCreateAdminSchema
>;
