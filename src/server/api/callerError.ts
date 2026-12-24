import { type TRPCError } from '@trpc/server';
import { DrizzleQueryError } from 'drizzle-orm/errors';
import { ZodError } from 'zod';

import { errorText, type TranslateErrorText } from '~/lib/i18n/ErrorText';
import { validationMessage } from '~/lib/validationMessage';

export const INTERNAL_ERROR_MESSAGE = errorText('trpc.internal');

export function callerMessageOf(
    error: TRPCError,
    translate: TranslateErrorText,
    isDetailShown = true,
): string {
    if (isUnexpectedFailure(error)) return translate(INTERNAL_ERROR_MESSAGE);
    return error.code === 'BAD_REQUEST' &&
        error.cause instanceof ZodError &&
        error.message === error.cause.message
        ? validationMessage(error.cause, translate, isDetailShown)
        : translate(error.message);
}

export function isStorageFailure(error: TRPCError): boolean {
    return (
        isUnexpectedFailure(error) &&
        (error.cause instanceof DrizzleQueryError ||
            error.cause instanceof ZodError)
    );
}

export function isUnexpectedFailure(error: TRPCError): boolean {
    return (
        error.code === 'INTERNAL_SERVER_ERROR' &&
        error.message === error.cause?.message
    );
}
