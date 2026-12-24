import type { Booking } from '~/lib/accounting/core/types';
import type { RunOutcome, RunStatus } from '~/lib/accounting/runs/types';

import {
    INTERRUPTED_RUN,
    isInterruptedRun,
} from '~/lib/accounting/runs/PostingLease';

export const LOCKED_RUN_STATUSES = [
    'posted',
    'posting',
] as const satisfies readonly RunStatus[];

export const POSTED_OUTCOME = 'posted' satisfies RunOutcome['status'];

const POSTED_BOOKING =
    'This booking is already posted, so an edit here would not reach the accounting backend. Change it there.';

const UNCERTAIN_BOOKING =
    'This booking may already be posted, so an edit here might not reach the accounting backend. Send the run again first.';

export interface EditableRun {
    outcomes: Record<string, RunOutcome>;
    status: RunStatus;
    updatedAt: Date;
}

export function bookingLock(run: EditableRun, txnId: string): null | string {
    const outcome = run.outcomes[txnId];
    if (run.status === 'posted' || outcome?.status === POSTED_OUTCOME) {
        return POSTED_BOOKING;
    }
    if (isInterruptedRun(run)) return INTERRUPTED_RUN;
    if (run.status === 'posting') return 'This run is being posted right now.';
    return outcome?.mayBePosted === true ? UNCERTAIN_BOOKING : null;
}

export function bookingLocks(
    run: EditableRun & { bookings: readonly Booking[] },
): Record<string, string> {
    return Object.fromEntries(
        run.bookings.flatMap(({ txnId }) => {
            const lock = bookingLock(run, txnId);
            return lock === null ? [] : [[txnId, lock]];
        }),
    );
}
