import type { Booking } from '~/lib/accounting/core/types';
import type {
    ProviderMutation,
    ProviderSession,
} from '~/lib/accounting/providers/provider';

import { lookedUp } from '~/lib/accounting/core/BookingLookup';
import { isMutationOf } from '~/lib/accounting/core/BookingReference';
import {
    DUPLICATE_WINDOW_DAYS,
    isIncomingPayout,
} from '~/lib/accounting/core/CrossSourceDeduplicator';
import { type ISODate, IsoDate } from '~/lib/accounting/core/date';
import { ExplainedError } from '~/lib/accounting/core/ExplainedError';
import { toCents } from '~/lib/accounting/core/money';
import { errorText } from '~/lib/i18n/ErrorText';

const MUTATION_LOOKUP_LIMIT = 2000;

export class ExistingMutationGuard {
    private readonly around = new Map<ISODate, Promise<ProviderMutation[]>>();

    constructor(
        private readonly session: ProviderSession,
        private readonly runBookings: readonly Booking[],
        private readonly ownExternalIds: ReadonlySet<string>,
    ) {}

    private isOwn(mutation: ProviderMutation): boolean {
        return (
            this.ownExternalIds.has(mutation.externalId) ||
            this.runBookings.some((booking) => isMutationOf(mutation, booking))
        );
    }

    private async listAround(date: ISODate): Promise<ProviderMutation[]> {
        const dateFrom = IsoDate.addDays(date, -DUPLICATE_WINDOW_DAYS);
        const dateTo = IsoDate.addDays(date, DUPLICATE_WINDOW_DAYS);
        const mutations = await this.session.listMutations({
            dateFrom,
            dateTo,
            includeRows: true,
            limit: MUTATION_LOOKUP_LIMIT,
        });
        if (mutations.length >= MUTATION_LOOKUP_LIMIT) {
            throw new ExplainedError(
                errorText('accounting.posting.tooManyToCheck', {
                    count: String(mutations.length),
                    end: dateTo,
                    start: dateFrom,
                }),
            );
        }
        return mutations;
    }

    private mutationsAround(date: ISODate): Promise<ProviderMutation[]> {
        const known = this.around.get(date);
        if (known !== undefined) return known;
        const mutations = lookedUp(() => this.listAround(date));
        this.around.set(date, mutations);
        return mutations;
    }

    async findDuplicate(
        booking: Booking,
    ): Promise<ProviderMutation | undefined> {
        if (!isIncomingPayout(booking)) return undefined;
        const mutations = await this.mutationsAround(booking.date);
        return mutations.find(
            (mutation) =>
                !this.isOwn(mutation) &&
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
        );
    }
}
