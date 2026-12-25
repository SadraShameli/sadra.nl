import { describe, expect, it } from 'vitest';

import { RiseCsvParser } from '~/lib/accounting/providers/rise/csv-parser';

const HEADER =
    'Date,Entity,Type,Description,Currency,Amount,Balance (per currency),Invoice From,Invoice To,Payee,Invoice Number,Invoice Reason,External ID';

const TRADEIFY_PAYMENT =
    '"Nov 11, 2026 05:25:13 AM",Default Account,Payment,Payment for Trading work - someone@example.com,USD,2250.00,2250.00,"Someone, Street 1, City, NL","Tradeify Holdings, Corp, 4830 W Park Rd, Hollywood, FL, 33021, US",Someone,513471139293045948,,508608';
const MYFUNDED_PAYMENT =
    '"Nov 18, 2025 09:30:21 PM",MyFunded Futures LLC,Payment,CONTRACT,USD,800.00,,,,,,,';
const WITHDRAW =
    '"Nov 05, 2026 02:42:44 PM",Wise Personal,Withdraw,,USD,-1948.98,0.00,,,,,,';

describe('RiseCsvParser account history export', () => {
    it('books a payment under the company named in Invoice To without its address', () => {
        const txns = new RiseCsvParser().parse(
            [HEADER, TRADEIFY_PAYMENT].join('\n'),
        );

        expect(txns).toEqual([
            {
                date: '2026-11-11',
                direction: 'IN',
                merchant: 'Tradeify Holdings, Corp',
                sourceAmount: 2250,
                sourceCurrency: 'USD',
                sourceFee: 0,
                sourceFeeCurrency: null,
                sourceId: 'rise-csv',
                txnId: 'rise:508608',
            },
        ]);
    });

    it('falls back to the entity as payer and a synthetic txnId when invoice details are empty', () => {
        const txns = new RiseCsvParser().parse(
            [HEADER, MYFUNDED_PAYMENT].join('\n'),
        );

        expect(txns).toHaveLength(1);
        expect(txns[0]).toMatchObject({
            date: '2025-11-18',
            merchant: 'MyFunded Futures LLC',
            txnId: 'rise:2025-11-18:800.00:MyFunded Futures LLC',
        });
    });

    it('never books withdrawals, so moving money to your own wallet is not income', () => {
        const txns = new RiseCsvParser().parse(
            [HEADER, WITHDRAW, TRADEIFY_PAYMENT].join('\n'),
        );

        expect(txns.map((t) => t.merchant)).toEqual([
            'Tradeify Holdings, Corp',
        ]);
    });

    it('fails loudly on a payment whose date cannot be read', () => {
        expect(() =>
            new RiseCsvParser().parse(
                [
                    HEADER,
                    'yesterday,Default Account,Payment,,USD,10.00,,,,,,,',
                ].join('\n'),
            ),
        ).toThrow(/date “yesterday” .* cannot be read/);
    });

    it('still reads the older Date, Description, Amount export', () => {
        const txns = new RiseCsvParser().parse(
            'Date,Description,Amount\n2026/11/05 10:00:00,Paid from payer@example.com,19.00',
        );

        expect(txns[0]?.merchant).toBe('payer@example.com');
    });
});

describe('RiseCsvParser account history header detection', () => {
    it('reads the history format when the file starts with a byte order mark', () => {
        const bom = String.fromCodePoint(0xfe_ff);
        const txns = new RiseCsvParser().parse(
            `${bom}${HEADER}\n${MYFUNDED_PAYMENT}`,
        );

        expect(txns).toHaveLength(1);
    });
});
