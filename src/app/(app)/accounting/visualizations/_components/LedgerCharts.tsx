'use client';

import { type ReactNode, useId } from 'react';

import type { LedgerMovement } from '~/lib/accounting/core/LedgerMovement';
import type {
    analyzeLedgerMovements,
    LedgerPeriod,
    MutationHistory,
    ReturnScope,
} from '~/lib/accounting/visualization';

import { ChartSize } from '~/components/ChartSkeleton';
import { ToolPanel } from '~/components/ToolPanel';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import {
    FILTER_FIELD_WIDTH,
    FILTER_LABEL_CLASS,
} from '~/components/ui/filter-control';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import InfoPopover from '~/components/ui/info-popover';
import { Label } from '~/components/ui/label';
import { LedgerMovementCategory } from '~/lib/accounting/core/LedgerMovement';
import { Eur } from '~/lib/accounting/core/money';
import { cn } from '~/lib/utilities';

import {
    AccountingChart,
    type AccountingMetric,
    formatMetric,
    MetricKey,
    MetricStyle,
    MetricUnit,
} from './AccountingChart';
import { AccountingRanking, type RankingItem } from './AccountingRanking';
import { AccountingStats } from './AccountingStats';

const BOOKED_INCOME = 'Booked income';
const BOOKED_SPENDING = 'Booked spending';
const BOOKED_NET = 'Booked net';
const RETURN_ON_SPENDING = 'Return on spending';
const PROFIT_LOSS = 'Profit and loss';
const LIQUID_MOVEMENT = 'Net liquid-account movement';

const returnMetric: AccountingMetric<LedgerPeriod> = {
    color: 'var(--chart-4)',
    key: MetricKey.Return,
    label: RETURN_ON_SPENDING,
    style: MetricStyle.Line,
    unit: MetricUnit.Percent,
    value: (point) => point.returnOnSpend,
};

const bookedIncomeMetric: AccountingMetric<LedgerPeriod> = {
    color: 'var(--chart-1)',
    key: MetricKey.Income,
    label: BOOKED_INCOME,
    style: MetricStyle.Bar,
    unit: MetricUnit.Euros,
    value: (point) => point.income,
};

const bookedSpendingMetric: AccountingMetric<LedgerPeriod> = {
    color: 'var(--chart-3)',
    key: MetricKey.Spending,
    label: BOOKED_SPENDING,
    style: MetricStyle.Bar,
    unit: MetricUnit.Euros,
    value: (point) => point.spending,
};

const incomeMetrics: readonly AccountingMetric<LedgerPeriod>[] = [
    bookedIncomeMetric,
    bookedSpendingMetric,
    {
        color: 'var(--chart-2)',
        key: MetricKey.Net,
        label: BOOKED_NET,
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.net,
    },
    returnMetric,
];

const cumulativeMetrics: readonly AccountingMetric<LedgerPeriod>[] = [
    {
        color: 'var(--chart-1)',
        key: MetricKey.CumulativeIncome,
        label: 'Running income',
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.cumulativeIncome,
    },
    {
        color: 'var(--chart-3)',
        key: MetricKey.CumulativeSpending,
        label: 'Running spending',
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.cumulativeSpending,
    },
    {
        color: 'var(--chart-2)',
        key: MetricKey.CumulativeNet,
        label: 'Running net',
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.cumulativeNet,
    },
    {
        color: 'var(--chart-4)',
        key: MetricKey.CumulativeReturn,
        label: 'Running return',
        style: MetricStyle.Line,
        unit: MetricUnit.Percent,
        value: (point) => point.cumulativeReturn,
    },
];

const profitLossMetric: AccountingMetric<LedgerPeriod> = {
    color: 'var(--chart-1)',
    key: MetricKey.ProfitLoss,
    label: 'Net result',
    style: MetricStyle.Bar,
    unit: MetricUnit.Euros,
    value: (point) => point.profitLoss,
};

const liquidityMetric: AccountingMetric<LedgerPeriod> = {
    color: 'var(--chart-1)',
    key: MetricKey.Cash,
    label: LIQUID_MOVEMENT,
    style: MetricStyle.Bar,
    unit: MetricUnit.Euros,
    value: (point) => point.cash,
};

export type LedgerView = ReturnType<typeof analyzeLedgerMovements>;
type CodeNames = ReadonlyMap<string, string>;

interface LedgerScopeProperties {
    readonly accounts: readonly LedgerMovement[];
    readonly catalog: readonly LedgerMovement[];
    readonly disabled?: boolean;
    readonly ledgers: MutationHistory['ledgerNames'];
    readonly onChangeScope: (scope: ReturnScope) => void;
    readonly onResetScope: (() => void) | undefined;
    readonly scope: ReturnScope;
}

export function AccountingBookedFlowCharts({
    scope,
    view,
}: {
    readonly scope: ReturnScope;
    readonly view: LedgerView;
}) {
    const headingId = useId();
    const charts = [
        {
            description: 'Credits less debits on the selected income ledgers.',
            hasLedgers: scope.income.length > 0,
            metric: bookedIncomeMetric,
            title: 'Income',
        },
        {
            description:
                'Debits less credits on the selected spending ledgers.',
            hasLedgers: scope.spending.length > 0,
            metric: bookedSpendingMetric,
            title: 'Spending',
        },
    ];
    return (
        <section aria-labelledby={headingId} className="grid gap-4">
            <ToolSectionHeading
                className="border-b border-line pb-3"
                id={headingId}
            >
                Income and spending
            </ToolSectionHeading>
            <div className="grid gap-4 lg:grid-cols-2">
                {charts.map(({ description, hasLedgers, metric, title }) =>
                    hasLedgers ? (
                        <AccountingChart
                            description={description}
                            key={metric.key}
                            metrics={[metric]}
                            points={view.series}
                            size={ChartSize.Compact}
                            title={title}
                            titleAs="h3"
                        />
                    ) : (
                        <ToolPanel
                            description={description}
                            key={metric.key}
                            title={title}
                            titleAs="h3"
                        >
                            <p className="text-sm text-muted-foreground">
                                Choose ledgers to show this chart.
                            </p>
                        </ToolPanel>
                    ),
                )}
            </div>
        </section>
    );
}

export function AccountingLedgerCharts({
    incomeAndSpending,
    ledgers,
    view,
}: {
    readonly incomeAndSpending: ReactNode;
    readonly ledgers: MutationHistory['ledgerNames'];
    readonly view: LedgerView;
}) {
    const cashHeadingId = useId();
    const names = ledgerNamesByCode(ledgers);
    return (
        <div className="grid gap-8">
            <AccountingChart
                actions={
                    <div>
                        <p className="m-0 text-xs text-ink-muted">
                            {profitLossMetric.label}
                        </p>
                        <p className="m-0 font-mono text-2xl font-semibold text-ink tabular-nums">
                            {Eur.format(view.total.profitLoss)}
                        </p>
                    </div>
                }
                description="Credits less debits across all profit-and-loss accounts."
                metrics={[profitLossMetric]}
                points={view.series}
                title={PROFIT_LOSS}
            />
            {incomeAndSpending}
            <AccountingRanking
                description="Signed result by profit-and-loss ledger. Credits are positive."
                items={accountRanks(
                    view.accounts,
                    names,
                    LedgerMovementCategory.ProfitLoss,
                    undefined,
                    true,
                )}
                title="Profit and loss by ledger"
                unit={MetricUnit.Euros}
            />
            <section aria-labelledby={cashHeadingId} className="grid gap-4">
                <ToolSectionHeading
                    className="border-b border-line pb-3"
                    id={cashHeadingId}
                >
                    Cash and VAT
                </ToolSectionHeading>
                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <AccountingChart
                        description="Change across liquid asset accounts. Transfers may span reporting dates."
                        metrics={[liquidityMetric]}
                        points={view.series}
                        title={LIQUID_MOVEMENT}
                        titleAs="h3"
                    />
                    <div className="grid gap-4">
                        <AccountingRanking
                            description="Net change in each liquid asset account during the selected dates."
                            items={accountRanks(
                                view.accounts,
                                names,
                                LedgerMovementCategory.Cash,
                            )}
                            title="Cash accounts"
                            titleAs="h3"
                            unit={MetricUnit.Euros}
                        />
                        <AccountingRanking
                            description="Posted tax-account movements. Debits are positive and credits are negative."
                            items={accountRanks(
                                view.accounts,
                                names,
                                LedgerMovementCategory.Vat,
                            )}
                            title="VAT ledger movements"
                            titleAs="h3"
                            unit={MetricUnit.Euros}
                        />
                    </div>
                </div>
            </section>
        </div>
    );
}

export function AccountingReturnCharts({
    ledgers,
    scope,
    view,
}: {
    readonly ledgers: MutationHistory['ledgerNames'];
    readonly scope: ReturnScope;
    readonly view: LedgerView;
}) {
    const names = ledgerNamesByCode(ledgers);
    const { series, total } = view;
    return (
        <div className="grid gap-6">
            <AccountingStats
                stats={[
                    {
                        label: BOOKED_INCOME,
                        unit: MetricUnit.Euros,
                        value: scope.income.length === 0 ? null : total.income,
                    },
                    {
                        label: BOOKED_SPENDING,
                        unit: MetricUnit.Euros,
                        value:
                            scope.spending.length === 0 ? null : total.spending,
                    },
                    {
                        label: BOOKED_NET,
                        unit: MetricUnit.Euros,
                        value:
                            scope.income.length === 0 ||
                            scope.spending.length === 0
                                ? null
                                : total.net,
                    },
                    {
                        label: RETURN_ON_SPENDING,
                        unit: MetricUnit.Percent,
                        value: total.returnOnSpend,
                    },
                ]}
            />
            {scope.income.length > 0 && scope.spending.length > 0 && (
                <>
                    <AccountingChart
                        description="Net bookings for the selected ledgers in each interval. Return uses the percentage axis."
                        metrics={incomeMetrics}
                        points={series}
                        title="Income, spending and return"
                    />
                    <AccountingChart
                        description="Running EUR totals and return on cumulative spending from the start of the selected dates."
                        metrics={cumulativeMetrics}
                        points={series}
                        title="Cumulative returns"
                    />
                </>
            )}
            <div className="grid gap-6 lg:grid-cols-2">
                <AccountingRanking
                    description="Net credit movement in the selected income accounts."
                    items={accountRanks(
                        view.accounts,
                        names,
                        LedgerMovementCategory.ProfitLoss,
                        scope.income,
                        true,
                    )}
                    title="Income by ledger"
                    unit={MetricUnit.Euros}
                />
                <AccountingRanking
                    description="Net debit movement in the selected spending accounts."
                    items={accountRanks(
                        view.accounts,
                        names,
                        LedgerMovementCategory.ProfitLoss,
                        scope.spending,
                    )}
                    title="Spending by ledger"
                    unit={MetricUnit.Euros}
                />
            </div>
        </div>
    );
}

export function AccountingReturnControls({
    onRetry,
    rate,
    ...properties
}: LedgerScopeProperties & {
    readonly onRetry?: () => void;
    readonly rate: null | number;
}) {
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
            <LedgerScopeFilters {...properties} />
            <div className="grid w-full min-w-0 grid-cols-2 items-end gap-3 md:flex md:w-auto md:items-center">
                <p className="m-0 flex min-w-0 flex-col gap-0.5 text-xs text-ink-muted md:flex-row md:items-baseline md:gap-1">
                    <span>{RETURN_ON_SPENDING}</span>
                    <strong className="min-w-20 font-medium text-ink tabular-nums">
                        {formatMetric(MetricUnit.Percent, rate)}
                    </strong>
                </p>
                <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-ink">
                        Return calculation
                    </span>
                    <InfoPopover title="Return calculation">
                        <div className="grid gap-2">
                            <p>
                                Choose the profit-and-loss ledgers used for
                                income, spending, and return. Suggestions use
                                each ledger’s net posting over the full
                                available history.
                            </p>
                            <p>
                                Return equals (income minus spending) divided by
                                net spending. Select both ledger groups and a
                                period with positive net spending to see a
                                percentage.
                            </p>
                        </div>
                    </InfoPopover>
                </div>
            </div>
            {onRetry !== undefined && (
                <Button
                    onClick={onRetry}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    Retry ledger filters
                </Button>
            )}
        </div>
    );
}

function accountRanks(
    accounts: readonly LedgerMovement[],
    names: CodeNames,
    category: LedgerMovementCategory,
    codes?: readonly string[],
    areCreditsPositive = false,
): RankingItem[] {
    return accounts
        .filter(
            (account) =>
                account.category === category &&
                (codes === undefined || codes.includes(account.code)),
        )
        .map(({ balance, code }) => ({
            id: code,
            label: names.get(code) ?? `Ledger ${code}`,
            value: areCreditsPositive
                ? Eur.toNumber(
                      Eur.subtract(Eur.zero(), Eur.fromNumber(balance)),
                  )
                : balance,
        }));
}

function ledgerNamesByCode(ledgers: MutationHistory['ledgerNames']): CodeNames {
    return new Map(
        ledgers.map(({ code, name }) => [code, `${code} · ${name}`]),
    );
}

function LedgerScopeFilters({
    accounts,
    catalog,
    disabled,
    ledgers,
    onChangeScope,
    onResetScope,
    scope,
}: LedgerScopeProperties) {
    const filterId = useId();
    const names = ledgerNamesByCode(ledgers);
    const codes = new Set(
        [...catalog, ...accounts]
            .filter(
                ({ category }) =>
                    category === LedgerMovementCategory.ProfitLoss,
            )
            .map(({ code }) => code),
    );
    const options = [...codes]
        .toSorted((left, right) =>
            left.localeCompare(right, undefined, { numeric: true }),
        )
        .map((code) => ({
            label: names.get(code) ?? `Ledger ${code}`,
            value: code,
        }));
    const fields = [
        {
            label: 'Income ledgers',
            onChange: (income: string[]) => onChangeScope({ ...scope, income }),
            options: options.filter(
                ({ value }) => !scope.spending.includes(value),
            ),
            placeholder: 'Choose income ledgers',
            selected: scope.income,
        },
        {
            label: 'Spending ledgers',
            onChange: (spending: string[]) =>
                onChangeScope({ ...scope, spending }),
            options: options.filter(
                ({ value }) => !scope.income.includes(value),
            ),
            placeholder: 'Choose spending ledgers',
            selected: scope.spending,
        },
    ];
    return (
        <div className="grid w-full min-w-0 grid-cols-2 items-start gap-3 md:flex md:w-auto md:flex-wrap md:items-end">
            {fields.map((field, index) => {
                const id = `${filterId}-${String(index)}`;
                return (
                    <div
                        className="flex min-w-0 flex-col gap-1"
                        key={field.label}
                    >
                        <Label className={FILTER_LABEL_CLASS} htmlFor={id}>
                            {field.label}
                        </Label>
                        <FilterMultiSelect
                            {...field}
                            className={cn(
                                FILTER_FIELD_WIDTH,
                                'justify-between px-3 text-left',
                            )}
                            disabled={disabled}
                            id={id}
                        />
                    </div>
                );
            })}
            {onResetScope !== undefined && (
                <Button
                    className="col-span-2 justify-self-start"
                    disabled={disabled}
                    onClick={onResetScope}
                    size="sm"
                    type="button"
                    variant="ghost"
                >
                    Use suggested ledgers
                </Button>
            )}
        </div>
    );
}
