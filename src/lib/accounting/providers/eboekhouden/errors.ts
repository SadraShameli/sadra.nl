import { z } from 'zod';

import { AccountingProviderError } from '~/lib/accounting/core/provider-error';
import { SecurityErrorType } from '~/lib/accounting/providers/eboekhouden/enums';
import { errorText } from '~/lib/i18n/ErrorText';
import { withoutSecrets } from '~/lib/observability/Redaction';

const UNAUTHORIZED = 401;

const titlesSchema = z.array(z.string());
const titlesByFieldSchema = z.record(z.string(), titlesSchema);
const errorTitlesSchema = z.union([titlesSchema, titlesByFieldSchema]);

export const apiErrorPayloadSchema = z.object({
    code: z.string().nullish(),
    errors: errorTitlesSchema.nullish(),
    propertyName: z.string().nullish(),
    raw: z.unknown().optional(),
    securityType: z.enum(SecurityErrorType).nullish(),
    status: z.coerce.number(),
    title: z.string().default(''),
    type: z.string().default('http'),
});

export type ApiErrorPayload = z.infer<typeof apiErrorPayloadSchema>;

export class EBoekhoudenError extends AccountingProviderError {
    readonly payload: ApiErrorPayload;
    constructor(payload: ApiErrorPayload) {
        const code = payload.code ?? String(payload.status);
        super(
            payload.status === UNAUTHORIZED
                ? errorText('accounting.eboekhoudenKeyRefused')
                : errorText('accounting.eboekhoudenFailed', {
                      code: withoutSecrets(code),
                      reason: withoutSecrets(payload.title),
                  }),
            payload.status,
        );
        this.name = 'EBoekhoudenError';
        this.payload = payload;
    }
}

export class ApiError extends EBoekhoudenError {
    constructor(payload: ApiErrorPayload) {
        super(payload);
        this.name = 'ApiError';
    }
}

export class SecurityApiError extends EBoekhoudenError {
    readonly securityType: null | SecurityErrorType;
    constructor(payload: ApiErrorPayload) {
        super(payload);
        this.name = 'SecurityApiError';
        this.securityType = payload.securityType ?? null;
    }
}

export class ValidationApiError extends EBoekhoudenError {
    constructor(payload: ApiErrorPayload) {
        super(payload);
        this.name = 'ValidationApiError';
    }
}

const KNOWN_PAYMENT_REFERENCE = 'MUTA_008';

export function isKnownPaymentReference(error: unknown): boolean {
    return (
        error instanceof EBoekhoudenError &&
        error.payload.code === KNOWN_PAYMENT_REFERENCE
    );
}

export function payloadFromResponse(
    status: number,
    body: unknown,
): ApiErrorPayload {
    if (body && typeof body === 'object' && !Array.isArray(body)) {
        const fields = Object.fromEntries(
            Object.entries(body).map(([key, value]): [string, unknown] => [
                key.charAt(0).toLowerCase() + key.slice(1),
                value,
            ]),
        );
        const parsed = apiErrorPayloadSchema.safeParse({
            ...fields,
            raw: body,
            status: fields.status ?? status,
        });
        if (parsed.success) return parsed.data;
    }
    return {
        raw: { body },
        status,
        title: stringifyBody(body).slice(0, 200),
        type: 'http',
    };
}

export function raiseForPayload(payload: ApiErrorPayload): never {
    switch (payload.type) {
        case 'security': {
            throw new SecurityApiError(payload);
        }
        case 'validation': {
            throw new ValidationApiError(payload);
        }
        default: {
            throw new ApiError(payload);
        }
    }
}

function stringifyBody(body: unknown): string {
    if (body === null || body === undefined) return '';
    if (typeof body === 'string') return body;
    if (typeof body === 'number' || typeof body === 'boolean') {
        return String(body);
    }
    try {
        return JSON.stringify(body);
    } catch {
        return '[unserialisable error body]';
    }
}
