import { TRPCClientError, type TRPCLink } from '@trpc/client';
import { observable } from '@trpc/server/observable';

import type { AppRouter } from '~/server/api/root';

import { isAbortError } from '~/lib/abort';

export function unreachableLink(message: string): TRPCLink<AppRouter> {
    return () =>
        ({ next, op }) =>
            observable((observer) =>
                next(op).subscribe({
                    complete: () => observer.complete(),
                    error: (error) =>
                        observer.error(
                            isUnreachable(error)
                                ? new TRPCClientError(message, { cause: error })
                                : error,
                        ),
                    next: (value) => observer.next(value),
                }),
            );
}

function isUnreachable({ cause, data }: TRPCClientError<AppRouter>): boolean {
    return (
        data === undefined && cause instanceof TypeError && !isAbortError(cause)
    );
}
