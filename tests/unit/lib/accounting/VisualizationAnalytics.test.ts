import { describe, expect, it } from 'vitest';

import { LedgerId } from '~/lib/accounting/core/ids';
import { LedgerMovementCategory } from '~/lib/accounting/core/LedgerMovement';
import { MutationKind } from '~/lib/accounting/core/MutationKind';
import {
    type AccountingChartPeriod,
    analyzeLedgerMovements,
    analyzeMutationActivity,
    type LabelledLedgerMovementReport,
    type MutationActivity,
} from '~/lib/accounting/visualization';

const FIRST: AccountingChartPeriod = {
    from: '2024-02-28',
    label: 'February',
    to: '2024-02-29',
};

const SECOND: AccountingChartPeriod = {
    from: '2024-03-01',
    label: 'March',
    to: '2024-03-31',
};

const BANK = LedgerId('bank');

function entry(
    date: string,
    kind: MutationKind,
    amount: number,
    missingAmount = 0,
): MutationActivity {
    return { amount, count: 1, date, kind, ledgerId: BANK, missingAmount };
}

describe('accounting visualization arithmetic', () => {
    it('keeps invoice and payment amounts separate and retains negative corrections', () => {
        const entries = [
            entry('2024-02-27', MutationKind.MoneyReceived, 100),
            entry('2024-02-28', MutationKind.InvoiceSent, 100.1),
            entry('2024-02-29', MutationKind.InvoicePaymentReceived, 100.1),
            entry('2024-03-01', MutationKind.MoneySent, 20.23),
            entry('2024-03-31', MutationKind.MoneySent, -5.11),
            entry('2024-04-01', MutationKind.MoneySent, 100),
        ];

        const view = analyzeMutationActivity(entries, [FIRST, SECOND]);

        expect(view.total).toMatchObject({
            count: 4,
            net: 84.98,
            received: 100.1,
            sales: 100.1,
            sent: 15.12,
        });
        expect(view.series[1]).toMatchObject({ cumulativeNet: 84.98 });
        expect(view.byLedger).toEqual([{ count: 4, ledgerId: BANK }]);
    });

    it('distinguishes a missing amount from a period with no bookings', () => {
        const view = analyzeMutationActivity(
            [entry('2024-02-29', MutationKind.MoneyReceived, 0, 1)],
            [FIRST, SECOND],
        );

        expect(view.series[0]).toMatchObject({
            count: 1,
            missingCashAmounts: 1,
            net: null,
            received: null,
        });
        expect(view.series[1]).toMatchObject({
            count: 0,
            missingCashAmounts: 0,
            received: 0,
        });
    });

    it('uses signed ledger costs, excludes unselected accounts and divides cumulative totals', () => {
        const pnl = LedgerMovementCategory.ProfitLoss;
        const report: LabelledLedgerMovementReport = [
            {
                ...FIRST,
                movements: [
                    { balance: -100, category: pnl, code: 'income' },
                    { balance: 60, category: pnl, code: 'cost' },
                    {
                        balance: 200,
                        category: LedgerMovementCategory.Cash,
                        code: 'bank',
                    },
                ],
            },
            {
                ...SECOND,
                movements: [
                    { balance: -20, category: pnl, code: 'cost' },
                    { balance: -1000, category: pnl, code: 'outside-scope' },
                ],
            },
        ];

        const view = analyzeLedgerMovements(report, {
            income: ['income'],
            spending: ['cost'],
        });

        expect(view.series[1]).toMatchObject({
            cumulativeIncome: 100,
            cumulativeNet: 60,
            cumulativeReturn: 1.5,
            cumulativeSpending: 40,
            profitLoss: 1020,
            returnOnSpend: null,
            spending: -20,
        });
    });
});
