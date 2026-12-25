'use client';

import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import type { LedgerMovement } from '~/lib/accounting/core/LedgerMovement';
import type {
    analyzeLedgerMovements,
    LedgerPeriod,
    MutationHistory,
    ReturnScope,
} from '~/lib/accounting/visualization';

import { ChartSize } from '~/components/ChartSkeleton';
import { Button } from '~/components/ui/button';
import { SeriesLook } from '~/components/ui/chart/series-look';
import {
    FILTER_FIELD_WIDTH,
    FILTER_LABEL_CLASS,
} from '~/components/ui/filter-control';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import { Label } from '~/components/ui/label';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { LedgerMovementCategory } from '~/lib/accounting/core/LedgerMovement';
import { Eur } from '~/lib/accounting/core/money';
import { type Translator } from '~/lib/i18n/Translator';
import { cn } from '~/lib/utilities';

import {
    AccountingChart,
    AccountingChartNotice,
    type AccountingMetric,
    MetricKey,
    MetricStyle,
} from './AccountingChart';
import { AccountingRanking, type RankingItem } from './AccountingRanking';
import { AccountingStats } from './AccountingStats';
import { MetricUnit } from './MetricValue';

export type LedgerView = ReturnType<typeof analyzeLedgerMovements>;

type CodeNames = ReadonlyMap<string, string>;

type LedgerMetricName =
    | 'income'
    | 'liquidMovement'
    | 'net'
    | 'netResult'
    | 'returnOnSpending'
    | 'runningIncome'
    | 'runningNet'
    | 'runningReturn'
    | 'runningSpending'
    | 'spending';
interface LedgerScopeProperties {
    readonly accounts: readonly LedgerMovement[];
    readonly catalog: readonly LedgerMovement[];
    readonly disabled?: boolean;
    readonly isLoading: boolean;
    readonly ledgers: MutationHistory['ledgerNames'];
    readonly onChangeScope: (scope: ReturnScope) => void;
    readonly onResetScope: (() => void) | undefined;
    readonly onRetry: (() => void) | undefined;
    readonly scope: ReturnScope;
}

const SCOPE_FILTER_CLASS = cn(FILTER_FIELD_WIDTH, 'md:w-48');
const PLACEHOLDER_OPTION = 'pending';
const PLACEHOLDER_OPTIONS = [
    {
        label: <SkeletonText className="w-20" />,
        value: PLACEHOLDER_OPTION,
    },
];

type LedgerText = Translator<'accounting.visualizations.ledgers'>;

export function AccountingBookedFlowCharts({
    scope,
    view,
}: {
    readonly scope: ReturnScope;
    readonly view: LedgerView;
}) {
    const t = useLedgerText();
    const metrics = ledgerMetrics(t);
    const charts = [
        {
            description: t('incomeDescription'),
            hasLedgers: scope.income.length > 0,
            metric: metrics.income,
            notice: t('chooseIncomeFirst'),
            title: t('income'),
        },
        {
            description: t('spendingDescription'),
            hasLedgers: scope.spending.length > 0,
            metric: metrics.spending,
            notice: t('chooseSpendingFirst'),
            title: t('spending'),
        },
    ];
    return (
        <div className="grid items-start gap-6 lg:grid-cols-2">
            {charts.map(({ description, hasLedgers, metric, notice, title }) =>
                hasLedgers ? (
                    <AccountingChart
                        description={description}
                        key={metric.key}
                        metrics={[metric]}
                        points={view.series}
                        scaledWith={charts.map((chart) => chart.metric)}
                        size={ChartSize.Compact}
                        title={title}
                    />
                ) : (
                    <AccountingChartNotice
                        description={description}
                        key={metric.key}
                        notice={notice}
                        size={ChartSize.Compact}
                        title={title}
                    />
                ),
            )}
        </div>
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
    const t = useLedgerText();
    const metrics = ledgerMetrics(t);
    const names = ledgerNamesByCode(ledgers);
    return (
        <div className="grid gap-6">
            <AccountingStats
                stats={[
                    {
                        info: t('netResultInfo'),
                        label: metrics.netResult.label,
                        unit: metrics.netResult.unit,
                        value: view.total.profitLoss,
                    },
                    {
                        label: metrics.liquidMovement.label,
                        unit: metrics.liquidMovement.unit,
                        value: view.total.cash,
                    },
                ]}
            />
            <AccountingChart
                description={t('profitLossDescription')}
                metrics={[metrics.netResult]}
                points={view.series}
                title={t('profitLoss')}
            />
            {incomeAndSpending}
            <AccountingRanking
                description={t('profitLossByLedgerDescription')}
                items={accountRanks(
                    t,
                    view.accounts,
                    names,
                    LedgerMovementCategory.ProfitLoss,
                    undefined,
                    true,
                )}
                title={t('profitLossByLedger')}
                unit={MetricUnit.Euros}
            />
            <AccountingChart
                description={t('liquidDescription')}
                metrics={[metrics.liquidMovement]}
                points={view.series}
                title={t('liquidMovement')}
            />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <AccountingRanking
                    description={t('cashAccountsDescription')}
                    items={accountRanks(
                        t,
                        view.accounts,
                        names,
                        LedgerMovementCategory.Cash,
                    )}
                    title={t('cashAccounts')}
                    unit={MetricUnit.Euros}
                />
                <AccountingRanking
                    description={t('vatDescription')}
                    items={accountRanks(
                        t,
                        view.accounts,
                        names,
                        LedgerMovementCategory.Vat,
                    )}
                    title={t('vatTitle')}
                    unit={MetricUnit.Euros}
                />
            </div>
        </div>
    );
}

export function AccountingLedgerControls({
    accounts,
    catalog,
    disabled,
    isLoading,
    ledgers,
    onChangeScope,
    onResetScope,
    onRetry,
    scope,
}: LedgerScopeProperties) {
    const t = useLedgerText();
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
            label: names.get(code) ?? t('ledger', { code }),
            value: code,
        }));
    const fields = [
        {
            label: t('incomeLedgers'),
            onChange: (income: string[]) => onChangeScope({ ...scope, income }),
            options: options.filter(
                ({ value }) => !scope.spending.includes(value),
            ),
            placeholder: t('noneChosen'),
            selected: scope.income,
        },
        {
            label: t('spendingLedgers'),
            onChange: (spending: string[]) =>
                onChangeScope({ ...scope, spending }),
            options: options.filter(
                ({ value }) => !scope.income.includes(value),
            ),
            placeholder: t('noneChosen'),
            selected: scope.spending,
        },
    ];
    return (
        <div className="grid min-w-0 grid-cols-2 items-end gap-3 rounded-xl border border-line bg-surface-raised p-4 md:flex md:flex-wrap md:p-6">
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
                        {isLoading ? (
                            <ToolbarSelect
                                className={SCOPE_FILTER_CLASS}
                                disabled
                                id={id}
                                label={field.label}
                                onValueChange={ignoreChange}
                                options={PLACEHOLDER_OPTIONS}
                                value={PLACEHOLDER_OPTION}
                            />
                        ) : (
                            <FilterMultiSelect
                                {...field}
                                bulkLabels={{
                                    all: t('selectAll'),
                                    none: t('selectNone'),
                                }}
                                className={cn(
                                    SCOPE_FILTER_CLASS,
                                    'justify-between px-3 text-left',
                                )}
                                countText={(count) =>
                                    t('ledgerCount', { count })
                                }
                                disabled={disabled}
                                id={id}
                            />
                        )}
                    </div>
                );
            })}
            {onResetScope !== undefined && (
                <Button
                    className="col-span-2"
                    disabled={disabled}
                    onClick={onResetScope}
                    type="button"
                    variant="outline"
                >
                    {t('useSuggested')}
                </Button>
            )}
            {onRetry !== undefined && (
                <Button
                    className="col-span-2"
                    onClick={onRetry}
                    type="button"
                    variant="outline"
                >
                    {t('retryFilters')}
                </Button>
            )}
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
    const t = useLedgerText();
    const metrics = ledgerMetrics(t);
    const names = ledgerNamesByCode(ledgers);
    const { series, total } = view;
    const notice =
        scope.income.length === 0
            ? t('chooseIncomeFirst')
            : scope.spending.length === 0
              ? t('chooseSpendingFirst')
              : null;
    const charts = [
        {
            description: t('incomeReturnDescription'),
            metrics: [metrics.income, metrics.spending, metrics.net],
            returns: metrics.returnOnSpending,
            title: t('incomeReturnTitle'),
        },
        {
            description: t('cumulativeDescription'),
            metrics: [
                metrics.runningIncome,
                metrics.runningSpending,
                metrics.runningNet,
            ],
            returns: metrics.runningReturn,
            title: t('cumulativeTitle'),
        },
    ];
    return (
        <div className="grid gap-6">
            <AccountingStats
                stats={[
                    {
                        label: t('bookedIncome'),
                        unit: MetricUnit.Euros,
                        value: scope.income.length === 0 ? null : total.income,
                    },
                    {
                        label: t('bookedSpending'),
                        unit: MetricUnit.Euros,
                        value:
                            scope.spending.length === 0 ? null : total.spending,
                    },
                    {
                        info: t('bookedNetInfo'),
                        label: t('bookedNet'),
                        unit: MetricUnit.Euros,
                        value:
                            scope.income.length === 0 ||
                            scope.spending.length === 0
                                ? null
                                : total.net,
                    },
                    {
                        info: t('returnFormula'),
                        label: t('returnOnSpending'),
                        unit: MetricUnit.Percent,
                        value: total.returnOnSpend,
                    },
                ]}
            />
            {charts.map(({ description, metrics: shown, returns, title }) =>
                notice === null ? (
                    <AccountingChart
                        description={description}
                        key={title}
                        metrics={shown}
                        points={series}
                        tableMetrics={[returns]}
                        title={title}
                    />
                ) : (
                    <AccountingChartNotice
                        description={description}
                        key={title}
                        notice={notice}
                        title={title}
                    />
                ),
            )}
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <AccountingRanking
                    description={t('incomeByLedgerDescription')}
                    emptyTitle={
                        scope.income.length === 0
                            ? t('chooseIncomeFirst')
                            : undefined
                    }
                    items={accountRanks(
                        t,
                        view.accounts,
                        names,
                        LedgerMovementCategory.ProfitLoss,
                        scope.income,
                        true,
                    )}
                    title={t('incomeByLedger')}
                    unit={MetricUnit.Euros}
                />
                <AccountingRanking
                    description={t('spendingByLedgerDescription')}
                    emptyTitle={
                        scope.spending.length === 0
                            ? t('chooseSpendingFirst')
                            : undefined
                    }
                    items={accountRanks(
                        t,
                        view.accounts,
                        names,
                        LedgerMovementCategory.ProfitLoss,
                        scope.spending,
                    )}
                    title={t('spendingByLedger')}
                    unit={MetricUnit.Euros}
                />
            </div>
        </div>
    );
}

function accountRanks(
    t: LedgerText,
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
            label: names.get(code) ?? t('ledger', { code }),
            value: areCreditsPositive
                ? Eur.toNumber(
                      Eur.subtract(Eur.zero(), Eur.fromNumber(balance)),
                  )
                : balance,
        }));
}

function ignoreChange(): void {
    return;
}

function ledgerMetrics(
    t: LedgerText,
): Readonly<Record<LedgerMetricName, AccountingMetric<LedgerPeriod>>> {
    return {
        income: {
            key: MetricKey.Income,
            label: t('bookedIncome'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.income,
        },
        liquidMovement: {
            key: MetricKey.Cash,
            label: t('liquidMovement'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.cash,
        },
        net: {
            key: MetricKey.Net,
            label: t('bookedNet'),
            look: SeriesLook.Dashed,
            style: MetricStyle.Line,
            unit: MetricUnit.Euros,
            value: (point) => point.net,
        },
        netResult: {
            key: MetricKey.ProfitLoss,
            label: t('netResult'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.profitLoss,
        },
        returnOnSpending: {
            key: MetricKey.Return,
            label: t('returnOnSpending'),
            look: SeriesLook.Dotted,
            style: MetricStyle.Line,
            unit: MetricUnit.Percent,
            value: (point) => point.returnOnSpend,
        },
        runningIncome: {
            key: MetricKey.CumulativeIncome,
            label: t('runningIncome'),
            look: SeriesLook.Solid,
            style: MetricStyle.Line,
            unit: MetricUnit.Euros,
            value: (point) => point.cumulativeIncome,
        },
        runningNet: {
            key: MetricKey.CumulativeNet,
            label: t('runningNet'),
            look: SeriesLook.Dashed,
            style: MetricStyle.Line,
            unit: MetricUnit.Euros,
            value: (point) => point.cumulativeNet,
        },
        runningReturn: {
            key: MetricKey.CumulativeReturn,
            label: t('runningReturn'),
            look: SeriesLook.Dotted,
            style: MetricStyle.Line,
            unit: MetricUnit.Percent,
            value: (point) => point.cumulativeReturn,
        },
        runningSpending: {
            key: MetricKey.CumulativeSpending,
            label: t('runningSpending'),
            look: SeriesLook.Striped,
            style: MetricStyle.Line,
            unit: MetricUnit.Euros,
            value: (point) => point.cumulativeSpending,
        },
        spending: {
            key: MetricKey.Spending,
            label: t('bookedSpending'),
            look: SeriesLook.Striped,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.spending,
        },
    };
}

function ledgerNamesByCode(ledgers: MutationHistory['ledgerNames']): CodeNames {
    return new Map(
        ledgers.map(({ code, name }) => [code, `${code} · ${name}`]),
    );
}

function useLedgerText(): LedgerText {
    return useTranslations('accounting.visualizations.ledgers');
}
