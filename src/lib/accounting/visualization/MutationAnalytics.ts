import type { LedgerId } from '~/lib/accounting/core/ids';

import { Eur } from '~/lib/accounting/core/money';
import { MutationKind } from '~/lib/accounting/core/MutationKind';

import type { AccountingChartPeriod } from './AccountingPeriod';
import type { MutationActivity } from './MutationHistory';

const RECEIPTS = [
    MutationKind.MoneyReceived,
    MutationKind.InvoicePaymentReceived,
];
const PAYMENTS = [MutationKind.MoneySent, MutationKind.InvoicePaymentSent];

export interface MutationPeriod extends AccountingChartPeriod, MutationMetrics {
    readonly cumulativeNet: null | number;
}

interface AmountStat {
    readonly amount: Eur;
    readonly count: number;
    readonly missingAmount: number;
}

interface LedgerCount {
    readonly count: number;
    readonly ledgerId: LedgerId | null;
}

interface MutationAnalytics {
    readonly byLedger: LedgerCount[];
    readonly byType: MutationTypeCount[];
    readonly series: MutationPeriod[];
    readonly total: MutationMetrics;
}

interface MutationMetrics {
    readonly cashCount: number;
    readonly count: number;
    readonly invoiceCount: number;
    readonly missingCashAmounts: number;
    readonly missingInvoiceAmounts: number;
    readonly net: null | number;
    readonly purchases: null | number;
    readonly received: null | number;
    readonly sales: null | number;
    readonly sent: null | number;
}

interface MutationTypeCount {
    readonly count: number;
    readonly kind: MutationKind;
}

class MutationTotals {
    private count = 0;
    readonly byLedger = new Map<LedgerId | null, number>();
    readonly byType = new Map<MutationKind, AmountStat>();

    private get(kind: MutationKind): AmountStat {
        return this.byType.get(kind) ?? emptyStat();
    }

    private total(kinds: readonly MutationKind[]): AmountStat {
        return kinds.reduce(
            (total, kind) => addStats(total, this.get(kind)),
            emptyStat(),
        );
    }

    add({
        amount,
        count,
        kind,
        ledgerId,
        missingAmount,
    }: MutationActivity): void {
        this.count += count;
        this.byLedger.set(ledgerId, (this.byLedger.get(ledgerId) ?? 0) + count);
        this.byType.set(
            kind,
            addStats(this.get(kind), {
                amount: Eur.fromNumber(amount),
                count,
                missingAmount,
            }),
        );
    }

    toMetrics(): MutationMetrics {
        const receipts = this.total(RECEIPTS);
        const payments = this.total(PAYMENTS);
        const cash = addStats(receipts, payments);
        const sales = this.get(MutationKind.InvoiceSent);
        const purchases = this.get(MutationKind.InvoiceReceived);
        return {
            cashCount: cash.count,
            count: this.count,
            invoiceCount: sales.count + purchases.count,
            missingCashAmounts: cash.missingAmount,
            missingInvoiceAmounts:
                sales.missingAmount + purchases.missingAmount,
            net: reportedAmount({
                ...cash,
                amount: Eur.subtract(receipts.amount, payments.amount),
            }),
            purchases: reportedAmount(purchases),
            received: reportedAmount(receipts),
            sales: reportedAmount(sales),
            sent: reportedAmount(payments),
        };
    }
}

export function analyzeMutationActivity(
    activity: readonly MutationActivity[],
    periods: readonly AccountingChartPeriod[],
): MutationAnalytics {
    const total = new MutationTotals();
    let cumulative = Eur.zero();
    const series = periods.map((period) => {
        const subtotal = new MutationTotals();
        for (const entry of activity) {
            if (entry.date < period.from || entry.date > period.to) continue;
            subtotal.add(entry);
            total.add(entry);
        }
        const metrics = subtotal.toMetrics();
        if (metrics.net !== null)
            cumulative = Eur.add(cumulative, Eur.fromNumber(metrics.net));
        return {
            ...period,
            ...metrics,
            cumulativeNet:
                metrics.net === null ? null : Eur.toNumber(cumulative),
        };
    });
    return {
        byLedger: [...total.byLedger].map(([ledgerId, count]) => ({
            count,
            ledgerId,
        })),
        byType: [...total.byType].map(([kind, stats]) => ({
            count: stats.count,
            kind,
        })),
        series,
        total: total.toMetrics(),
    };
}

function addStats(left: AmountStat, right: AmountStat): AmountStat {
    return {
        amount: Eur.add(left.amount, right.amount),
        count: left.count + right.count,
        missingAmount: left.missingAmount + right.missingAmount,
    };
}

function emptyStat(): AmountStat {
    return { amount: Eur.zero(), count: 0, missingAmount: 0 };
}

function reportedAmount({
    amount,
    count,
    missingAmount,
}: AmountStat): null | number {
    return count === missingAmount && count > 0 ? null : Eur.toNumber(amount);
}
