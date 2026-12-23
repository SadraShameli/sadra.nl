import type { LedgerMovement } from '~/lib/accounting/core/LedgerMovement';

import { LedgerMovementCategory } from '~/lib/accounting/core/LedgerMovement';
import { Eur } from '~/lib/accounting/core/money';
import { returnOnCost } from '~/lib/finance/returnOnCost';

import type { AccountingChartPeriod } from './AccountingPeriod';
import type {
    LabelledLedgerMovementReport,
    LedgerMovementReport,
} from './LedgerMovementReport';

export interface LedgerPeriod extends AccountingChartPeriod, LedgerMetrics {
    readonly cumulativeIncome: number;
    readonly cumulativeNet: number;
    readonly cumulativeReturn: null | number;
    readonly cumulativeSpending: number;
}

export interface ReturnScope {
    readonly income: readonly string[];
    readonly spending: readonly string[];
}

interface LedgerAnalytics {
    readonly accounts: LedgerMovement[];
    readonly series: LedgerPeriod[];
    readonly total: LedgerMetrics;
}

interface LedgerMetrics {
    readonly cash: number;
    readonly income: number;
    readonly net: number;
    readonly profitLoss: number;
    readonly returnOnSpend: null | number;
    readonly spending: number;
}

class LedgerTotals {
    private cash = Eur.zero();
    private income = Eur.zero();
    private profitLoss = Eur.zero();
    private spending = Eur.zero();

    constructor(private readonly scope: ReturnScope) {}

    add({ balance, category, code }: LedgerMovement): void {
        const value = Eur.fromNumber(balance);
        if (category === LedgerMovementCategory.Cash)
            this.cash = Eur.add(this.cash, value);
        if (category !== LedgerMovementCategory.ProfitLoss) return;
        this.profitLoss = Eur.subtract(this.profitLoss, value);
        if (this.scope.income.includes(code)) {
            this.income = Eur.subtract(this.income, value);
        } else if (this.scope.spending.includes(code)) {
            this.spending = Eur.add(this.spending, value);
        }
    }

    toMetrics(): LedgerMetrics {
        const net = Eur.toNumber(Eur.subtract(this.income, this.spending));
        const spending = Eur.toNumber(this.spending);
        return {
            cash: Eur.toNumber(this.cash),
            income: Eur.toNumber(this.income),
            net,
            profitLoss: Eur.toNumber(this.profitLoss),
            returnOnSpend:
                this.scope.income.length === 0 ||
                this.scope.spending.length === 0
                    ? null
                    : returnOnCost(net, spending),
            spending,
        };
    }
}

export function analyzeLedgerMovements(
    report: LabelledLedgerMovementReport,
    scope: ReturnScope,
): LedgerAnalytics {
    const total = new LedgerTotals(scope);
    const balances = new Map<
        string,
        { balance: Eur; category: LedgerMovementCategory; code: string }
    >();
    const series = report.map(({ from, label, movements, to }) => {
        const subtotal = new LedgerTotals(scope);
        for (const movement of movements) {
            subtotal.add(movement);
            total.add(movement);
            const balance = balances.get(movement.code)?.balance ?? Eur.zero();
            balances.set(movement.code, {
                balance: Eur.add(balance, Eur.fromNumber(movement.balance)),
                category: movement.category,
                code: movement.code,
            });
        }
        const cumulative = total.toMetrics();
        return {
            ...subtotal.toMetrics(),
            cumulativeIncome: cumulative.income,
            cumulativeNet: cumulative.net,
            cumulativeReturn: cumulative.returnOnSpend,
            cumulativeSpending: cumulative.spending,
            from,
            label,
            to,
        };
    });
    return {
        accounts: balances
            .values()
            .map((row) => ({ ...row, balance: Eur.toNumber(row.balance) }))
            .toArray(),
        series,
        total: total.toMetrics(),
    };
}

export function suggestReturnScope(report: LedgerMovementReport): ReturnScope {
    const income: string[] = [];
    const spending: string[] = [];
    const movements = report.flatMap((period) => period.movements);
    for (const row of movements) {
        if (row.category !== LedgerMovementCategory.ProfitLoss) continue;
        if (row.balance < 0) income.push(row.code);
        if (row.balance > 0) spending.push(row.code);
    }
    return { income, spending };
}
