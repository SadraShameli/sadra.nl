import type { Booking } from '~/lib/accounting/core/types';

import {
    isRefusedByProvider,
    RateLimitError,
} from '~/lib/accounting/core/provider-error';
import { RetryPolicy } from '~/lib/accounting/core/retry-policy';
import { errorMessage } from '~/lib/errorMessage';

export class HeldBookingError extends Error {
    readonly isThere: boolean;

    constructor(
        reason: string,
        options: ErrorOptions & { readonly isThere?: boolean } = {},
    ) {
        super(reason, options);
        this.name = 'HeldBookingError';
        this.isThere = options.isThere ?? false;
    }
}

export class PausedRunError extends Error {
    constructor(reason: string, options?: ErrorOptions) {
        super(reason, options);
        this.name = 'PausedRunError';
    }
}

export async function lookedUp<T>(lookup: () => Promise<T>): Promise<T> {
    try {
        return await RetryPolicy.default.execute(
            lookup,
            (error) => !isRefusedByProvider(error),
        );
    } catch (error) {
        if (error instanceof RateLimitError) {
            throw new PausedRunError(error.message, { cause: error });
        }
        throw new HeldBookingError(
            `it could not be looked up first (${errorMessage(error)})`,
            { cause: error },
        );
    }
}

export function onlyMatch<T>(
    matches: readonly T[],
    booking: Booking,
    idOf: (match: T) => string,
): null | T {
    if (matches.length > 1) {
        const ids = matches.map((match) => idOf(match)).join(', ');
        throw new HeldBookingError(
            `${matches.length} mutations carry transaction id ${booking.txnId} (${ids}); remove the extra ones there first`,
            { isThere: true },
        );
    }
    return matches[0] ?? null;
}
