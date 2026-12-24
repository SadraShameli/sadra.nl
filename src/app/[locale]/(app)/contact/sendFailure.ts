import type { TRPCClientErrorLike } from '@trpc/client';

import type { AppRouter } from '~/server/api/root';

import { errorText } from '~/lib/i18n/ErrorText';

export function sendFailure(
    error: null | TRPCClientErrorLike<AppRouter>,
): null | string {
    if (error === null) return null;
    return error.data?.code === 'TOO_MANY_REQUESTS'
        ? error.message
        : errorText('contact.sendFailed');
}
