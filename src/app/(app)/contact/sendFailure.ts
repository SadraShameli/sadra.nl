import type { TRPCClientErrorLike } from '@trpc/client';

import type { AppRouter } from '~/server/api/root';

const SEND_FAILED = 'Could not send your message right now.';

export function sendFailure(
    error: null | TRPCClientErrorLike<AppRouter>,
): null | string {
    if (error === null) return null;
    return error.data?.code === 'TOO_MANY_REQUESTS'
        ? error.message
        : SEND_FAILED;
}
