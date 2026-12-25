import type { Booking } from '~/lib/accounting/core/types';
import type { RunOutcome, RunStatus } from '~/lib/accounting/runs/types';

import { POSTED_OUTCOME } from '~/lib/accounting/runs/edit-policy';
import { failureOf } from '~/lib/accounting/runs/failureOf';
import {
    INTERRUPTED_RUN,
    minutesUntilSettled,
} from '~/lib/accounting/runs/PostingLease';
import { errorText } from '~/lib/i18n/ErrorText';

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

export function isUnconfirmedRun({
    outcomes,
    status,
}: {
    readonly outcomes: RunOutcomes;
    readonly status: RunStatus;
}): boolean {
    return (
        status === 'failed' &&
        Object.values(outcomes).some(({ mayBePosted }) => mayBePosted === true)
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
        errorText('accounting.posting.sentByAnotherRun'),
    );
}

function uncertainOutcomes(
    stored: RunOutcomes,
    attempts: readonly (readonly [txnId: string, at: string])[],
    reason: string,
): RunOutcomes {
    const failure = failureOf(reason);
    const uncertain = attempts.map(
        ([txnId, uncertainAt]): [string, RunOutcome] => [
            txnId,
            {
                ...failure,
                mayBePosted: true,
                status: 'failed',
                uncertainAt,
            },
        ],
    );
    return mergedOutcomes(stored, Object.fromEntries(uncertain));
}
