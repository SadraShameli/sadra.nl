import { TRPCError } from '@trpc/server';
import { getHTTPStatusCodeFromError } from '@trpc/server/http';
import { type NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

import { errorTextIn } from '~/lib/i18n/errorTextIn';
import { Locale } from '~/lib/i18n/Locale';
import { captureError } from '~/lib/observability/logger';
import { zodErrorResponse } from '~/lib/schemas/api';
import {
    callerMessageOf,
    INTERNAL_ERROR_MESSAGE,
} from '~/server/api/callerError';

const inEnglish = errorTextIn(Locale.English);

export const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store' };

export function parseJsonBody(body: Buffer): unknown {
    try {
        return JSON.parse(body.toString('utf8'));
    } catch (error) {
        throw new TRPCError({
            cause: error,
            code: 'BAD_REQUEST',
            message: 'The request body is not valid JSON',
        });
    }
}

export function privateJson(body: unknown, status?: number): NextResponse {
    return NextResponse.json(body, { headers: PRIVATE_HEADERS, status });
}

export async function readBodyWithin(
    request: NextRequest,
    maxBytes: number,
): Promise<Buffer> {
    if (Number(request.headers.get('content-length')) > maxBytes) {
        throw bodyTooLarge(maxBytes);
    }
    if (!request.body) return Buffer.alloc(0);

    const chunks: Uint8Array[] = [];
    let size = 0;
    for await (const chunk of request.body) {
        size += chunk.byteLength;
        if (size > maxBytes) throw bodyTooLarge(maxBytes);
        chunks.push(chunk);
    }
    return Buffer.concat(chunks, size);
}

export function restErrorResponse(error: unknown, tag: string): NextResponse {
    if (error instanceof ZodError) return zodErrorResponse(error);
    if (error instanceof TRPCError) {
        return NextResponse.json(
            { error: callerMessageOf(error, inEnglish) },
            {
                headers: PRIVATE_HEADERS,
                status: getHTTPStatusCodeFromError(error),
            },
        );
    }
    captureError(error, { tag });
    return NextResponse.json(
        { error: inEnglish(INTERNAL_ERROR_MESSAGE) },
        { status: 500 },
    );
}

function bodyTooLarge(maxBytes: number): TRPCError {
    return new TRPCError({
        code: 'PAYLOAD_TOO_LARGE',
        message: `The request body exceeds the ${maxBytes} byte limit`,
    });
}
