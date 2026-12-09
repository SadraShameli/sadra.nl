import type { RawTransaction } from '~/lib/accounting/core/types';

import { IsoDate } from '~/lib/accounting/core/date';
import { toCents } from '~/lib/accounting/core/money';

export const DUPLICATE_WINDOW_DAYS = 3;

export interface DedupeResult {
    dropped: DroppedDuplicate[];
    kept: RawTransaction[];
}

export interface DroppedDuplicate {
    dropped: RawTransaction;
    keptBy: RawTransaction;
}

export class CrossSourceDeduplicator {
    constructor(private readonly authorityOf: (sourceId: string) => number) {}

    private isDuplicateOf(tx: RawTransaction, keeper: RawTransaction): boolean {
        return (
            keeper.sourceId !== tx.sourceId &&
            this.authorityOf(keeper.sourceId) > this.authorityOf(tx.sourceId) &&
            keeper.sourceCurrency === tx.sourceCurrency &&
            toCents(keeper.sourceAmount) === toCents(tx.sourceAmount) &&
            IsoDate.daysBetween(keeper.date, tx.date) <= DUPLICATE_WINDOW_DAYS
        );
    }

    dedupe(txns: readonly RawTransaction[]): DedupeResult {
        const payouts = txns
            .filter((tx) => isIncomingPayout(tx))
            .toSorted(
                (a, b) => Number(a.date > b.date) - Number(a.date < b.date),
            );
        const claimed = new Set<RawTransaction>();
        const dropped = new Map<RawTransaction, DroppedDuplicate>();

        for (const tx of payouts) {
            const keeper = payouts.find(
                (candidate) =>
                    !claimed.has(candidate) &&
                    !dropped.has(candidate) &&
                    this.isDuplicateOf(tx, candidate),
            );
            if (keeper === undefined) continue;
            claimed.add(keeper);
            dropped.set(tx, { dropped: tx, keptBy: keeper });
        }

        return {
            dropped: dropped.values().toArray(),
            kept: txns.filter((tx) => !dropped.has(tx)),
        };
    }
}

export function isIncomingPayout(tx: {
    direction: string;
    isRefund?: boolean;
}): boolean {
    return tx.direction === 'IN' && tx.isRefund !== true;
}
