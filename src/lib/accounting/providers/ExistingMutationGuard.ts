import type { Booking } from '~/lib/accounting/core/types';
import type {
    ProviderMutation,
    ProviderSession,
} from '~/lib/accounting/providers/provider';

import {
    DUPLICATE_WINDOW_DAYS,
    isIncomingPayout,
} from '~/lib/accounting/core/CrossSourceDeduplicator';
import { IsoDate } from '~/lib/accounting/core/date';
import { toCents } from '~/lib/accounting/core/money';
import { RetryPolicy } from '~/lib/accounting/core/retry-policy';

const MUTATION_LOOKUP_LIMIT = 2000;

export class ExistingMutationGuard {
    static async load(
        session: ProviderSession,
        bookings: readonly Booking[],
        ownExternalIds: ReadonlySet<string>,
    ): Promise<ExistingMutationGuard> {
        const dates = bookings
            .filter((b) => isIncomingPayout(b))
            .map((b) => b.date);
        const range = IsoDate.range(dates);
        if (range === null) {
            return new ExistingMutationGuard([], ownExternalIds);
        }
        const mutations = await RetryPolicy.default.execute(() =>
            session.listMutations({
                dateFrom: IsoDate.addDays(range.start, -DUPLICATE_WINDOW_DAYS),
                dateTo: IsoDate.addDays(range.end, DUPLICATE_WINDOW_DAYS),
                includeRows: true,
                limit: MUTATION_LOOKUP_LIMIT,
            }),
        );
        if (mutations.length >= MUTATION_LOOKUP_LIMIT) {
            throw new Error(
                `${mutations.length} mutations fall in ${range.start} to ${range.end}, which is more than can be checked for duplicates. Post a shorter date range.`,
            );
        }
        return new ExistingMutationGuard(mutations, ownExternalIds);
    }

    constructor(
        private readonly mutations: readonly ProviderMutation[],
        private readonly ownExternalIds: ReadonlySet<string>,
    ) {}

    findDuplicate(booking: Booking): ProviderMutation | undefined {
        return isIncomingPayout(booking)
            ? this.mutations.find(
                  (mutation) =>
                      !this.ownExternalIds.has(mutation.externalId) &&
                      !isReferenceOf(mutation, booking) &&
                      IsoDate.daysBetween(
                          IsoDate.parse(mutation.date),
                          booking.date,
                      ) <= DUPLICATE_WINDOW_DAYS &&
                      mutation.rows.some(
                          (row) =>
                              row.ledgerId === booking.counterpartLedger.id &&
                              toCents(Math.abs(row.amount)) ===
                                  toCents(booking.amountEur),
                      ),
              )
            : undefined;
    }
}

function isReferenceOf(mutation: ProviderMutation, booking: Booking): boolean {
    const reference = mutation.paymentReference ?? '';
    return reference !== '' && booking.txnId.startsWith(reference);
}
