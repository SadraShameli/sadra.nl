import { type TRPCError } from '@trpc/server';

export const INTERNAL_ERROR_MESSAGE = 'Internal server error';

export function callerMessageOf(error: TRPCError): string {
    return isUnexpectedFailure(error) ? INTERNAL_ERROR_MESSAGE : error.message;
}

export function isUnexpectedFailure(error: TRPCError): boolean {
    return (
        error.code === 'INTERNAL_SERVER_ERROR' &&
        error.message === error.cause?.message
    );
}
