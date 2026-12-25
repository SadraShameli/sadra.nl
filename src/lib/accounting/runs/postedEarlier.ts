import type { Booking } from '~/lib/accounting/core/types';
import type { RunOutcomes } from '~/lib/accounting/runs/outcomes';

export interface EarlierPosting {
    readonly importedAt: Date;
    readonly ledger: string;
}

export interface PostedImport {
    readonly bookings: readonly Booking[];
    readonly createdAt: Date;
    readonly outcomes: RunOutcomes;
}

export function postedEarlier(
    bookings: readonly Booking[],
    oldestFirst: readonly PostedImport[],
): Record<string, EarlierPosting> {
    const wanted = new Set(bookings.map(({ txnId }) => txnId));
    const found = new Map<string, EarlierPosting>();
    for (const earlier of oldestFirst) {
        for (const { counterpartLedger, txnId } of earlier.bookings) {
            if (
                !wanted.has(txnId) ||
                found.has(txnId) ||
                earlier.outcomes[txnId]?.status !== 'posted'
            )
                continue;
            found.set(txnId, {
                importedAt: earlier.createdAt,
                ledger: counterpartLedger.label,
            });
        }
    }
    return Object.fromEntries(found);
}
