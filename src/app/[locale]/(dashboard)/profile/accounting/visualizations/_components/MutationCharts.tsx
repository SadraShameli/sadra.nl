'use client';

import { useTranslations } from 'next-intl';

import type { LedgerId } from '~/lib/accounting/core/ids';
import type {
    analyzeMutationActivity,
    MutationHistory,
    MutationPeriod,
} from '~/lib/accounting/visualization';

import { ChartSize } from '~/components/ChartSkeleton';
import { InfoNote } from '~/components/InfoNote';
import { useIsPagePending } from '~/components/PendingPage';
import { ToolPanel } from '~/components/ToolPanel';
import { SeriesLook } from '~/components/ui/chart/series-look';
import { EmptyState } from '~/components/ui/empty-state';
import { MutationHistoryCoverage } from '~/lib/accounting/providers/provider';
import { useText } from '~/lib/i18n/useText';

import {
    AccountingChart,
    type AccountingMetric,
    MetricKey,
    MetricStyle,
} from './AccountingChart';
import { AccountingRanking, type RankingItem } from './AccountingRanking';
import { AccountingStats } from './AccountingStats';
import { MetricUnit } from './MetricValue';

type MutationView = ReturnType<typeof analyzeMutationActivity>;

export function AccountingBookingCharts({
    history,
    view,
}: {
    readonly history: MutationHistory;
    readonly view: MutationView;
}) {
    const { t } = useText('accounting.visualizations.bookings');
    const kindText = useTranslations('accounting.labels.mutationKinds');
    const countMetrics: readonly AccountingMetric<MutationPeriod>[] = [
        {
            key: MetricKey.Count,
            label: t('mutations'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Count,
            value: (point) => point.count,
        },
    ];
    const invoiceMetrics: readonly AccountingMetric<MutationPeriod>[] = [
        {
            key: MetricKey.Sales,
            label: t('salesInvoices'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.sales,
        },
        {
            key: MetricKey.Purchases,
            label: t('purchaseInvoices'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.purchases,
        },
    ];
    const ledgerById = new Map(
        history.ledgerNames.map((ledger) => [ledger.id, ledger]),
    );
    const placeOf = (ledgerId: LedgerId | null) => {
        if (ledgerId === null)
            return { id: 'unassigned', label: t('unassigned') };
        const ledger = ledgerById.get(ledgerId);
        return ledger === undefined
            ? { id: 'unknown', label: t('unknownLedger') }
            : { id: ledgerId, label: `${ledger.code} · ${ledger.name}` };
    };
    const ledgerItems = new Map<string, RankingItem>();
    for (const { count, ledgerId } of view.byLedger) {
        const place = placeOf(ledgerId);
        const counted = ledgerItems.get(place.id)?.value ?? 0;
        ledgerItems.set(place.id, { ...place, value: counted + count });
    }
    return (
        <div className="grid gap-6">
            <AccountingChart
                description={t(
                    history.coverage === MutationHistoryCoverage.AllMutations
                        ? 'activityAll'
                        : 'activityInvoices',
                )}
                metrics={countMetrics}
                points={view.series}
                title={t('activityTitle')}
            />
            <div className="grid items-start gap-6 lg:grid-cols-2">
                <AccountingRanking
                    description={t('byTypeDescription')}
                    items={view.byType.map(({ count, kind }) => ({
                        id: kind,
                        label: kindText(kind),
                        value: count,
                    }))}
                    title={t('byTypeTitle')}
                    unit={MetricUnit.Count}
                />
                <AccountingRanking
                    description={t('byLedgerDescription')}
                    items={ledgerItems.values().toArray()}
                    title={t('byLedgerTitle')}
                    unit={MetricUnit.Count}
                />
            </div>
            {view.total.missingInvoiceAmounts > 0 && (
                <InfoNote>
                    {t('missingInvoiceAmounts', {
                        count: view.total.missingInvoiceAmounts,
                    })}
                </InfoNote>
            )}
            {view.total.invoiceCount > view.total.missingInvoiceAmounts && (
                <div className="grid items-start gap-6 lg:grid-cols-2">
                    {invoiceMetrics.map((metric) => (
                        <AccountingChart
                            description={t('invoicesDescription')}
                            key={metric.key}
                            metrics={[metric]}
                            points={view.series}
                            scaledWith={invoiceMetrics}
                            size={ChartSize.Compact}
                            title={metric.label}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export function AccountingOverview({
    coverage,
    view,
}: {
    readonly coverage: MutationHistoryCoverage;
    readonly view: MutationView;
}) {
    const { t } = useText('accounting.visualizations.overview');
    const recordedMetrics: readonly AccountingMetric<MutationPeriod>[] = [
        {
            key: MetricKey.Received,
            label: t('receipts'),
            look: SeriesLook.Solid,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.received,
        },
        {
            key: MetricKey.Sent,
            label: t('payments'),
            look: SeriesLook.Striped,
            style: MetricStyle.Bar,
            unit: MetricUnit.Euros,
            value: (point) => point.sent,
        },
        {
            key: MetricKey.Net,
            label: t('net'),
            look: SeriesLook.Dashed,
            style: MetricStyle.Line,
            unit: MetricUnit.Euros,
            value: (point) => point.net,
        },
    ];
    const cumulativeMetrics: readonly AccountingMetric<MutationPeriod>[] = [
        {
            key: MetricKey.CumulativeNet,
            label: t('runningNet'),
            look: SeriesLook.Solid,
            style: MetricStyle.Line,
            unit: MetricUnit.Euros,
            value: (point) => point.cumulativeNet,
        },
    ];
    const { series, total } = view;
    const isPending = useIsPagePending();
    const hasCashAmounts =
        isPending || total.cashCount > total.missingCashAmounts;
    return (
        <div className="grid gap-6">
            <AccountingStats
                stats={[
                    {
                        label: t('receipts'),
                        unit: MetricUnit.Euros,
                        value: hasCashAmounts ? total.received : null,
                    },
                    {
                        label: t('payments'),
                        unit: MetricUnit.Euros,
                        value: hasCashAmounts ? total.sent : null,
                    },
                    {
                        info: t('netInfo'),
                        label: t('net'),
                        unit: MetricUnit.Euros,
                        value: hasCashAmounts ? total.net : null,
                    },
                    {
                        label: t('mutations'),
                        unit: MetricUnit.Count,
                        value: total.count,
                    },
                ]}
            />
            {total.missingCashAmounts > 0 && (
                <InfoNote>
                    {t('missingPaymentAmounts', {
                        count: total.missingCashAmounts,
                    })}
                </InfoNote>
            )}
            {hasCashAmounts && (
                <>
                    <AccountingChart
                        description={t('movementDescription')}
                        metrics={recordedMetrics}
                        points={series}
                        title={t('movementTitle')}
                    />
                    <AccountingChart
                        description={t('runningDescription')}
                        metrics={cumulativeMetrics}
                        points={series}
                        title={t('runningNet')}
                    />
                </>
            )}
            {!isPending && total.cashCount === 0 && (
                <ToolPanel title={t('movementTitle')}>
                    {coverage === MutationHistoryCoverage.Invoices ? (
                        <EmptyState
                            description={t('paymentsNotShared')}
                            title={t('paymentsNotSharedTitle')}
                        />
                    ) : (
                        <EmptyState
                            description={t('noAmountsDescription')}
                            title={t('noAmountsTitle')}
                        />
                    )}
                </ToolPanel>
            )}
        </div>
    );
}
