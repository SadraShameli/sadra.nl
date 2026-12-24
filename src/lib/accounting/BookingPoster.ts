import 'server-only';

import type { Booking } from '~/lib/accounting/core/types';
import type { ExistingMutationGuard } from '~/lib/accounting/providers/ExistingMutationGuard';
import type {
    PostingAttempt,
    ProviderSession,
} from '~/lib/accounting/providers/provider';
import type { RunOutcomes } from '~/lib/accounting/runs/outcomes';
import type { RunOutcome } from '~/lib/accounting/runs/types';

import {
    HeldBookingError,
    PausedRunError,
} from '~/lib/accounting/core/BookingLookup';
import {
    isRefusedByProvider,
    RateLimitError,
} from '~/lib/accounting/core/provider-error';
import {
    minutesUntilSettled,
    type PostingLease,
    SETTLE_MINUTES,
    TIME_LIMIT,
} from '~/lib/accounting/runs/PostingLease';
import { errorMessage } from '~/lib/errorMessage';

class BookingAttempt implements PostingAttempt {
    hasBeenLookedUp = false;
    hasSent = false;

    constructor(
        private readonly booking: Booking,
        private readonly previous: RunOutcome | undefined,
        private readonly guard: ExistingMutationGuard,
        private readonly lease: PostingLease,
    ) {}

    private assertSettled(): void {
        const at = this.previous?.uncertainAt;
        const minutes = at === undefined ? 0 : minutesUntilSettled(at);
        if (minutes > 0) {
            throw new HeldBookingError(
                `it was not found there, but an attempt less than ${SETTLE_MINUTES} minutes ago may still arrive; try again in ${minutes} min`,
            );
        }
    }

    get isResend(): boolean {
        return this.previous?.mayBePosted === true;
    }

    async assertMayCreate(): Promise<void> {
        this.lease.assertCanSend();
        this.hasBeenLookedUp = true;
        this.assertSettled();
        const duplicate = await this.guard.findDuplicate(this.booking);
        if (duplicate === undefined) return;
        throw new HeldBookingError(
            `Possible duplicate: mutation ${duplicate.externalId} on ${duplicate.date} has the same amount and ledger`,
        );
    }

    assertMaySend(): void {
        this.lease.assertCanSend();
        this.hasBeenLookedUp = true;
        this.assertSettled();
        this.hasSent = true;
    }
}

export class BookingPoster {
    private isAnyLookedUp = false;
    pausedBecause: null | string = null;

    constructor(
        private readonly session: ProviderSession,
        private readonly guard: ExistingMutationGuard,
        private readonly lease: PostingLease,
        private readonly outcomes: RunOutcomes,
        private readonly label: string,
    ) {}

    private failedOutcome(
        error: unknown,
        attempt: BookingAttempt,
        previous: RunOutcome | undefined,
    ): null | RunOutcome {
        const message = errorMessage(error);
        const isCutOff = error instanceof PausedRunError;
        if (isCutOff && attempt.hasSent) return this.uncertainOutcome(message);
        if (isCutOff || error instanceof RateLimitError) {
            this.pause(message, attempt);
            return null;
        }
        if (isRefusedByProvider(error)) {
            return { error: message, status: 'failed' };
        }
        if (error instanceof HeldBookingError) {
            const now = new Date().toISOString();
            return {
                error: `${attempt.hasSent ? 'Not finished at' : 'Not sent to'} ${this.label}: ${message}.`,
                status: 'failed',
                ...((attempt.isResend || error.isThere) && {
                    mayBePosted: true,
                    uncertainAt: attempt.hasSent
                        ? now
                        : (previous?.uncertainAt ?? now),
                }),
            };
        }
        return this.uncertainOutcome(message);
    }

    private pause(reason: string, attempt: BookingAttempt): void {
        this.pausedBecause ??=
            this.isAnyLookedUp || attempt.hasBeenLookedUp
                ? reason
                : `${reason} while the books at ${this.label} were still being looked through (if this happens every time, they are too large to post from here)`;
    }

    private async sent(
        booking: Booking,
        attempt: BookingAttempt,
        previous: RunOutcome | undefined,
    ): Promise<null | RunOutcome> {
        if (!this.lease.canSend) {
            this.pausedBecause ??= TIME_LIMIT;
            return null;
        }
        try {
            const { externalId } = await this.session.postBooking(
                booking,
                attempt,
            );
            attempt.hasBeenLookedUp = true;
            return { externalId, status: 'posted' };
        } catch (error) {
            return this.failedOutcome(error, attempt, previous);
        } finally {
            this.isAnyLookedUp ||= attempt.hasBeenLookedUp;
        }
    }

    private async stopped(
        attempt: BookingAttempt,
        signal: AbortSignal,
    ): Promise<null | RunOutcome> {
        await new Promise<void>((resolve) => {
            const timer = setTimeout(resolve, this.lease.stopsInMs);
            signal.addEventListener('abort', () => {
                clearTimeout(timer);
                resolve();
            });
        });
        if (attempt.hasSent) return this.uncertainOutcome(TIME_LIMIT);
        if (!signal.aborted) this.pause(TIME_LIMIT, attempt);
        return null;
    }

    private uncertainOutcome(reason: string): RunOutcome {
        return {
            error: `${this.label} did not confirm this booking, so it may be there: ${reason}. Send the run again in ${SETTLE_MINUTES} minutes; it is looked up by its id first.`,
            mayBePosted: true,
            status: 'failed',
            uncertainAt: new Date().toISOString(),
        };
    }

    async post(booking: Booking): Promise<null | RunOutcome> {
        if (this.pausedBecause !== null) return null;
        const previous = this.outcomes[booking.txnId];
        const attempt = new BookingAttempt(
            booking,
            previous,
            this.guard,
            this.lease,
        );
        const finished = new AbortController();
        try {
            return await Promise.race([
                this.sent(booking, attempt, previous),
                this.stopped(attempt, finished.signal),
            ]);
        } finally {
            finished.abort();
        }
    }
}
