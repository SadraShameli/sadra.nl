import type { RunStatus } from '~/lib/accounting/runs/types';

import { PausedRunError } from '~/lib/accounting/core/BookingLookup';
import { errorText } from '~/lib/i18n/ErrorText';

const SECOND_MS = 1000;
const MINUTE_MS = 60 * SECOND_MS;
const SEND_FOR_MS = 25 * SECOND_MS;
const STOP_AFTER_MS = 50 * SECOND_MS;
const LEASE_MS = 10 * MINUTE_MS;
const INTERRUPTED_AFTER_MS = 15 * MINUTE_MS;

export const SETTLE_MINUTES = 10;

export const TIME_LIMIT = errorText('accounting.posting.timeLimit');

export const INTERRUPTED_RUN = errorText('accounting.runInterrupted');

export class PostingLease {
    private readonly startedAt = Date.now();

    private get elapsedMs(): number {
        return Date.now() - this.startedAt;
    }

    get canSend(): boolean {
        return this.elapsedMs < SEND_FOR_MS;
    }

    get isExpired(): boolean {
        return this.elapsedMs >= LEASE_MS;
    }

    get stopsInMs(): number {
        return Math.max(0, STOP_AFTER_MS - this.elapsedMs);
    }

    assertCanSend(): void {
        if (!this.canSend) {
            throw new PausedRunError(TIME_LIMIT);
        }
    }
}

export function interruptedBefore(): Date {
    return new Date(Date.now() - INTERRUPTED_AFTER_MS);
}

export function isInterruptedRun(run: {
    status: RunStatus;
    updatedAt: Date;
}): boolean {
    return run.status === 'posting' && run.updatedAt <= interruptedBefore();
}

export function minutesUntilSettled(uncertainAt: string): number {
    const settledAt = Date.parse(uncertainAt) + SETTLE_MINUTES * MINUTE_MS;
    return Math.max(0, Math.ceil((settledAt - Date.now()) / MINUTE_MS));
}

export function oldestUnsettled(): Date {
    return new Date(Date.now() - SETTLE_MINUTES * MINUTE_MS);
}
