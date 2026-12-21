import { describe, expect, it } from 'vitest';

import type { RawTransaction } from '~/lib/accounting/core/types';

import { CrossSourceDeduplicator } from '~/lib/accounting/core/CrossSourceDeduplicator';
import { currencyCodeSchema } from '~/lib/accounting/core/currency';
import { isoDateSchema } from '~/lib/accounting/core/date';

const AUTHORITY: Record<string, number> = { 'rise-csv': 2, 'wise-api': 1 };
const dedupe = (txns: RawTransaction[]) =>
    new CrossSourceDeduplicator((id) => AUTHORITY[id] ?? 1).dedupe(txns);

function tx(
    fields: Partial<RawTransaction> & { txnId: string },
): RawTransaction {
    return {
        date: isoDateSchema.parse('2026-11-03'),
        direction: 'IN',
        merchant: 'Payer',
        sourceAmount: 1948.98,
        sourceCurrency: currencyCodeSchema.parse('USD'),
        sourceFee: 0,
        sourceFeeCurrency: null,
        sourceId: 'rise-csv',
        ...fields,
    };
}

describe('CrossSourceDeduplicator', () => {
    it('drops the bank row when a payout platform reports the same payout within the window', () => {
        const rise = tx({ txnId: 'rise:1' });
        const wise = tx({
            date: isoDateSchema.parse('2026-11-06'),
            merchant: 'Rise',
            sourceId: 'wise-api',
            txnId: 'wise-in-1',
        });

        const { dropped, kept } = dedupe([wise, rise]);

        expect(kept).toEqual([rise]);
        expect(dropped).toEqual([{ dropped: wise, keptBy: rise }]);
    });

    it('keeps both when the dates are further apart than the window', () => {
        const { dropped, kept } = dedupe([
            tx({ txnId: 'rise:1' }),
            tx({
                date: isoDateSchema.parse('2026-11-07'),
                sourceId: 'wise-api',
                txnId: 'wise-in-1',
            }),
        ]);

        expect(dropped).toEqual([]);
        expect(kept).toHaveLength(2);
    });

    it('keeps both when the amount or currency differs', () => {
        const { dropped } = dedupe([
            tx({ txnId: 'rise:1' }),
            tx({ sourceAmount: 1948.97, sourceId: 'wise-api', txnId: 'w1' }),
            tx({
                sourceCurrency: currencyCodeSchema.parse('EUR'),
                sourceId: 'wise-api',
                txnId: 'w2',
            }),
        ]);

        expect(dropped).toEqual([]);
    });

    it('matches one to one, so two real payouts of the same amount are not both swallowed by one', () => {
        const { dropped, kept } = dedupe([
            tx({ txnId: 'rise:1' }),
            tx({ sourceId: 'wise-api', txnId: 'w1' }),
            tx({ sourceId: 'wise-api', txnId: 'w2' }),
        ]);

        expect(dropped).toHaveLength(1);
        expect(kept.map((t) => t.txnId)).toEqual(['rise:1', 'w2']);
    });

    it('never drops rows from the same source or outgoing payments', () => {
        const { dropped } = dedupe([
            tx({ txnId: 'rise:1' }),
            tx({ txnId: 'rise:2' }),
            tx({ direction: 'OUT', sourceId: 'wise-api', txnId: 'card-1' }),
        ]);

        expect(dropped).toEqual([]);
    });
});
