import type { Booking } from '~/lib/accounting/core/types';
import type { RunOutcome, RunStatus } from '~/lib/accounting/runs/types';

import { POSTED_OUTCOME } from '~/lib/accounting/runs/edit-policy';
import {
    INTERRUPTED_RUN,
    minutesUntilSettled,
} from '~/lib/accounting/runs/PostingLease';

export type RunOutcomes = Readonly<Record<string, RunOutcome>>;

export function finishedStatus(
    bookings: readonly Booking[],
    outcomes: RunOutcomes,
    errorMessage: null | string,
): RunStatus {
    const states = bookings.map(({ txnId }) => outcomes[txnId]?.status);
    if (states.every((state) => state === POSTED_OUTCOME)) return 'posted';
    if (states.includes(POSTED_OUTCOME)) return 'partial';
    return errorMessage === null && states.every((s) => s === undefined)
        ? 'planned'
        : 'failed';
}

export function interruptedOutcomes({
    bookings,
    outcomes,
    updatedAt,
}: {
    bookings: readonly Booking[];
    outcomes: RunOutcomes;
    updatedAt: Date;
}): RunOutcomes {
    return uncertainOutcomes(
        outcomes,
        bookings.map(({ txnId }) => [txnId, updatedAt.toISOString()]),
        INTERRUPTED_RUN,
    );
}

export function mergedOutcomes(
    stored: RunOutcomes,
    latest: RunOutcomes,
): RunOutcomes {
    const posted = Object.entries(stored).filter(
        ([, outcome]) => outcome.status === POSTED_OUTCOME,
    );
    return { ...stored, ...latest, ...Object.fromEntries(posted) };
}

export function uncertainElsewhere(
    outcomes: RunOutcomes,
    bookings: readonly Booking[],
    others: readonly {
        readonly outcomes: RunOutcomes;
        readonly updatedAt: Date;
    }[],
): RunOutcomes {
    const attempts = bookings.flatMap(({ txnId }): [string, string][] => {
        const latest = others
            .map(({ outcomes: sent, updatedAt }) =>
                sent[txnId]?.status === POSTED_OUTCOME
                    ? updatedAt.toISOString()
                    : sent[txnId]?.uncertainAt,
            )
            .filter((at) => at !== undefined)
            .toSorted((a, b) => a.localeCompare(b))
            .at(-1);
        const own = outcomes[txnId]?.uncertainAt ?? '';
        return latest !== undefined &&
            latest > own &&
            minutesUntilSettled(latest) > 0
            ? [[txnId, latest]]
            : [];
    });
    return uncertainOutcomes(
        outcomes,
        attempts,
        'Another run sent this booking a moment ago, so it may be posted.',
    );
}

function uncertainOutcomes(
    stored: RunOutcomes,
    attempts: readonly (readonly [txnId: string, at: string])[],
    error: string,
): RunOutcomes {
    const uncertain = attempts.map(
        ([txnId, uncertainAt]): [string, RunOutcome] => [
            txnId,
            { error, mayBePosted: true, status: 'failed', uncertainAt },
        ],
    );
    return mergedOutcomes(stored, Object.fromEntries(uncertain));
}
