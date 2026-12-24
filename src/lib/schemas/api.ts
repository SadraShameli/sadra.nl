import { type NextRequest, NextResponse } from 'next/server';
import { z, type ZodError } from 'zod';

import {
    READINGS_PAGE_DEFAULT_LIMIT,
    READINGS_PAGE_MAX_LIMIT,
    RECORDINGS_PAGE_MAX_LIMIT,
    serialIdSchema,
} from '~/lib/schemas/sensor';

export const positiveIntIdSchema = z.coerce.number().pipe(serialIdSchema);

export const idPathParameterSchema = z.object({
    id: positiveIntIdSchema,
});

export const idSensorPathParameterSchema = z.object({
    id: positiveIntIdSchema,
    sensor_id: positiveIntIdSchema,
});

export const readingsPageQuerySchema = z.object({
    cursor: positiveIntIdSchema.optional(),
    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(READINGS_PAGE_MAX_LIMIT)
        .default(READINGS_PAGE_DEFAULT_LIMIT),
});

export const recordingsPageQuerySchema = z.object({
    cursor: positiveIntIdSchema.optional(),
    limit: z.coerce
        .number()
        .int()
        .min(1)
        .max(RECORDINGS_PAGE_MAX_LIMIT)
        .default(RECORDINGS_PAGE_MAX_LIMIT),
});

export const MAX_RECORDING_BYTES = 25 * 1024 * 1024;

export const MAX_READING_BYTES = 16 * 1024;

export function parseRouteParameters<T extends z.ZodType>(
    schema: T,
    input: unknown,
):
    | { data: z.infer<T>; response?: never }
    | { data?: never; response: NextResponse } {
    const result = schema.safeParse(input);
    return result.success
        ? { data: result.data }
        : { response: zodErrorResponse(result.error) };
}

export function parseSearchParameters<T extends z.ZodType>(
    schema: T,
    request: NextRequest,
): ReturnType<typeof parseRouteParameters<T>> {
    return parseRouteParameters(
        schema,
        Object.fromEntries(request.nextUrl.searchParams),
    );
}

export function zodErrorResponse(error: ZodError): NextResponse {
    return NextResponse.json(
        { error: 'Invalid input', issues: error.issues },
        { status: 400 },
    );
}
