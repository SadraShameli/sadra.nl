import { z } from 'zod';

import { ExternalId, LedgerId } from '~/lib/accounting/core/ids';
import { Eur } from '~/lib/accounting/core/money';
import { MutationKind } from '~/lib/accounting/core/MutationKind';
import {
    MutationHistoryCoverage,
    type ProviderLedger,
    type ProviderMutationHistory,
} from '~/lib/accounting/providers/provider';

const countSchema = z.int().nonnegative();
const ledgerIdSchema = z.string().transform((id) => LedgerId(id));

const activitySchema = z.object({
    amount: z.number(),
    count: countSchema,
    date: z.iso.date(),
    kind: z.enum(MutationKind),
    ledgerId: ledgerIdSchema.nullable(),
    missingAmount: countSchema,
});

const ledgerNameSchema = z.object({
    code: z.string(),
    id: ledgerIdSchema,
    name: z.string(),
});

export const mutationHistorySchema = z.object({
    activity: z.array(activitySchema),
    canReadLedgerMovements: z.boolean(),
    coverage: z.enum(MutationHistoryCoverage),
    ledgerNames: z.array(ledgerNameSchema),
});

export type MutationActivity = z.infer<typeof activitySchema>;
export type MutationHistory = z.infer<typeof mutationHistorySchema>;

class DailyMutationActivity {
    private amount = Eur.zero();
    private count = 0;
    private missingAmount = 0;

    constructor(
        private readonly date: string,
        private readonly ledgerId: LedgerId | null,
        private readonly kind: MutationKind,
    ) {}

    add(amount: null | number): void {
        this.count += 1;
        if (amount === null) {
            this.missingAmount += 1;
        } else {
            this.amount = Eur.add(this.amount, Eur.fromNumber(amount));
        }
    }

    toActivity(): MutationActivity {
        return {
            amount: Eur.toNumber(this.amount),
            count: this.count,
            date: this.date,
            kind: this.kind,
            ledgerId: this.ledgerId,
            missingAmount: this.missingAmount,
        };
    }
}

export class DuplicateHistoryMutationError extends Error {
    constructor() {
        super('The provider returned a duplicate mutation.');
    }
}

export function summarizeMutationHistory(
    { coverage, mutations }: ProviderMutationHistory,
    ledgers: readonly ProviderLedger[],
    canReadLedgerMovements: boolean,
): MutationHistory {
    const entries = new Map<string, DailyMutationActivity>();
    const seen = new Set<ExternalId>();
    for (const mutation of mutations) {
        const { amount, date, externalId, kind, ledgerId } = mutation;
        const identity = ExternalId(JSON.stringify([kind, externalId]));
        if (seen.has(identity)) throw new DuplicateHistoryMutationError();
        seen.add(identity);
        const key = JSON.stringify([date, ledgerId, kind]);
        let activity = entries.get(key);
        if (activity === undefined) {
            activity = new DailyMutationActivity(date, ledgerId, kind);
            entries.set(key, activity);
        }
        activity.add(amount);
    }
    return {
        activity: entries
            .values()
            .map((entry) => entry.toActivity())
            .toArray()
            .toSorted((left, right) => left.date.localeCompare(right.date)),
        canReadLedgerMovements,
        coverage,
        ledgerNames: ledgers.map(({ code, description, externalId }) => ({
            code,
            id: externalId,
            name: description,
        })),
    };
}
