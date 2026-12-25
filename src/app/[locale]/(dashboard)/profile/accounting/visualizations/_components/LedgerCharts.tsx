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
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { ToolSectionHeading } from '~/components/ToolSectionHeading';
import { Button } from '~/components/ui/button';
import { SeriesLook } from '~/components/ui/chart/series-look';
import {
    FILTER_FIELD_WIDTH,
    FILTER_LABEL_CLASS,
} from '~/components/ui/filter-control';
import { FilterMultiSelect } from '~/components/ui/filter-multi-select';
import InfoPopover from '~/components/ui/info-popover';
import { Label } from '~/components/ui/label';
import { SkeletonText } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { LedgerMovementCategory } from '~/lib/accounting/core/LedgerMovement';
import { Eur } from '~/lib/accounting/core/money';
import { type Translator } from '~/lib/i18n/Translator';
import { useLocaleFormat, useText } from '~/lib/i18n/useText';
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
    readonly scope: ReturnScope;
}

const SCOPE_FILTER_CLASS = cn(FILTER_FIELD_WIDTH, 'min-h-13.5');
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
    const headingId = useId();
    const charts = [
        {
            description: t('incomeDescription'),
            hasLedgers: scope.income.length > 0,
            metric: metrics.income,
            title: t('income'),
        },
        {
            description: t('spendingDescription'),
            hasLedgers: scope.spending.length > 0,
            metric: metrics.spending,
            title: t('spending'),
        },
    ];
    return (
        <section aria-labelledby={headingId} className="grid gap-4">
            <ToolSectionHeading
                className="border-b border-line pb-3"
                id={headingId}
            >
                {t('incomeAndSpending')}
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
                                {t('chooseLedgers')}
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
    const t = useLedgerText();
    const format = useLocaleFormat();
    const metrics = ledgerMetrics(t);
    const cashHeadingId = useId();
    const isPending = useIsPagePending();
    const names = ledgerNamesByCode(ledgers);
    return (
        <div className="grid gap-8">
            <AccountingChart
                actions={
                    <div>
                        <p className="m-0 text-xs text-ink-muted">
                            {metrics.netResult.label}
                        </p>
                        <p className="m-0 text-2xl font-semibold text-ink tabular-nums">
                            {isPending ? (
                                <SkeletonText />
                            ) : (
                                format.euros(view.total.profitLoss)
                            )}
                        </p>
                    </div>
                }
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
            <section aria-labelledby={cashHeadingId} className="grid gap-4">
                <ToolSectionHeading
                    className="border-b border-line pb-3"
                    id={cashHeadingId}
                >
                    {t('cashAndVat')}
                </ToolSectionHeading>
                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                    <AccountingChart
                        description={t('liquidDescription')}
                        metrics={[metrics.liquidMovement]}
                        points={view.series}
                        title={t('liquidMovement')}
                        titleAs="h3"
                    />
                    <div className="grid gap-4">
                        <AccountingRanking
                            description={t('cashAccountsDescription')}
                            items={accountRanks(
                                t,
                                view.accounts,
                                names,
                                LedgerMovementCategory.Cash,
                            )}
                            title={t('cashAccounts')}
                            titleAs="h3"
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
    const t = useLedgerText();
    const metrics = ledgerMetrics(t);
    const names = ledgerNamesByCode(ledgers);
    const { series, total } = view;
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
                        label: t('bookedNet'),
                        unit: MetricUnit.Euros,
                        value:
                            scope.income.length === 0 ||
                            scope.spending.length === 0
                                ? null
                                : total.net,
                    },
                    {
                        label: t('returnOnSpending'),
                        unit: MetricUnit.Percent,
                        value: total.returnOnSpend,
                    },
                ]}
            />
            {scope.income.length > 0 && scope.spending.length > 0 && (
                <>
                    <AccountingChart
                        description={t('incomeReturnDescription')}
                        metrics={[
                            metrics.income,
                            metrics.spending,
                            metrics.net,
                            metrics.returnOnSpending,
                        ]}
                        points={series}
                        title={t('incomeReturnTitle')}
                    />
                    <AccountingChart
                        description={t('cumulativeDescription')}
                        metrics={[
                            metrics.runningIncome,
                            metrics.runningSpending,
                            metrics.runningNet,
                            metrics.runningReturn,
                        ]}
                        points={series}
                        title={t('cumulativeTitle')}
                    />
                </>
            )}
            <div className="grid gap-6 lg:grid-cols-2">
                <AccountingRanking
                    description={t('incomeByLedgerDescription')}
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

export function AccountingReturnControls({
    isRateLoading,
    onRetry,
    rate,
    ...properties
}: LedgerScopeProperties & {
    readonly isRateLoading: boolean;
    readonly onRetry?: () => void;
    readonly rate: null | number;
}) {
    const t = useLedgerText();
    const chartText = useText('accounting.visualizations.chart');
    return (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3">
            <LedgerScopeFilters {...properties} />
            <div className="grid w-full min-w-0 grid-cols-2 items-end gap-3 md:flex md:w-auto md:items-center">
                <p className="m-0 flex min-w-0 flex-col gap-0.5 text-xs text-ink-muted md:flex-row md:items-baseline md:gap-1">
                    <span>{t('returnOnSpending')}</span>
                    <strong className="min-w-20 font-medium text-ink tabular-nums">
                        {isRateLoading ? (
                            <SkeletonText className="w-16" />
                        ) : (
                            formatMetric(chartText, MetricUnit.Percent, rate)
                        )}
                    </strong>
                </p>
                <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-ink">
                        {t('returnCalculation')}
                    </span>
                    <InfoPopover title={t('returnCalculation')}>
                        <div className="grid gap-2">
                            <p>{t('returnChoose')}</p>
                            <p>{t('returnFormula')}</p>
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
                    {t('retryFilters')}
                </Button>
            )}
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

function LedgerScopeFilters({
    accounts,
    catalog,
    disabled,
    isLoading,
    ledgers,
    onChangeScope,
    onResetScope,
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
            placeholder: t('chooseIncome'),
            selected: scope.income,
        },
        {
            label: t('spendingLedgers'),
            onChange: (spending: string[]) =>
                onChangeScope({ ...scope, spending }),
            options: options.filter(
                ({ value }) => !scope.income.includes(value),
            ),
            placeholder: t('chooseSpending'),
            selected: scope.spending,
        },
    ];
    return (
        <div className="grid w-full min-w-0 grid-cols-2 gap-3 md:flex md:w-auto md:flex-wrap">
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
                                className={cn(
                                    SCOPE_FILTER_CLASS,
                                    'grow justify-between px-3 text-left',
                                )}
                                disabled={disabled}
                                id={id}
                            />
                        )}
                    </div>
                );
            })}
            {onResetScope !== undefined && (
                <Button
                    className="col-span-2 self-end justify-self-start"
                    disabled={disabled}
                    onClick={onResetScope}
                    size="sm"
                    type="button"
                    variant="ghost"
                >
                    {t('useSuggested')}
                </Button>
            )}
        </div>
    );
}

function useLedgerText(): LedgerText {
    return useTranslations('accounting.visualizations.ledgers');
}
