import type { Booking } from '~/lib/accounting/core/types';

import { ExplainedError, reasonOf } from '~/lib/accounting/core/ExplainedError';
import {
    isRefusedByProvider,
    RateLimitError,
} from '~/lib/accounting/core/provider-error';
import { RetryPolicy } from '~/lib/accounting/core/retry-policy';
import { errorText } from '~/lib/i18n/ErrorText';

export class HeldBookingError extends ExplainedError {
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

export class PausedRunError extends ExplainedError {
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
            throw new PausedRunError(error.explanation, { cause: error });
        }
        throw new HeldBookingError(
            errorText('accounting.posting.lookupFailed', {
                reason: reasonOf(error),
            }),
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
            errorText('accounting.posting.severalMutations', {
                count: String(matches.length),
                ids,
                txnId: booking.txnId,
            }),
            { isThere: true },
        );
    }
    return matches[0] ?? null;
}
