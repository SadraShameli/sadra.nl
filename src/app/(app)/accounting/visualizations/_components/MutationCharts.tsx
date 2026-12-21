'use client';

import type {
    analyzeMutationActivity,
    MutationHistory,
    MutationPeriod,
} from '~/lib/accounting/visualization';

import { InfoNote } from '~/components/InfoNote';
import { ToolPanel } from '~/components/ToolPanel';
import { EmptyState } from '~/components/ui/empty-state';
import { MutationHistoryCoverage } from '~/lib/accounting/providers/provider';
import { formatCount } from '~/lib/format';

import {
    AccountingChart,
    type AccountingMetric,
    MetricKey,
    MetricStyle,
    MetricUnit,
} from './AccountingChart';
import { AccountingRanking } from './AccountingRanking';
import { AccountingStats } from './AccountingStats';

const RECORDED_RECEIVED = 'Recorded receipts';
const RECORDED_SENT = 'Recorded payments';
const RECORDED_NET = 'Net recorded movement';
const BOOKINGS = 'Mutations';

const countMetric: AccountingMetric<MutationPeriod> = {
    color: 'var(--chart-1)',
    key: MetricKey.Count,
    label: BOOKINGS,
    style: MetricStyle.Bar,
    unit: MetricUnit.Count,
    value: (point) => point.count,
};

const recordedMetrics: readonly AccountingMetric<MutationPeriod>[] = [
    {
        color: 'var(--chart-1)',
        key: MetricKey.Received,
        label: RECORDED_RECEIVED,
        style: MetricStyle.Bar,
        unit: MetricUnit.Euros,
        value: (point) => point.received,
    },
    {
        color: 'var(--chart-3)',
        key: MetricKey.Sent,
        label: RECORDED_SENT,
        style: MetricStyle.Bar,
        unit: MetricUnit.Euros,
        value: (point) => point.sent,
    },
    {
        color: 'var(--chart-2)',
        key: MetricKey.Net,
        label: 'Net movement',
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.net,
    },
];

const cumulativeMetrics: readonly AccountingMetric<MutationPeriod>[] = [
    {
        color: 'var(--chart-1)',
        key: MetricKey.CumulativeNet,
        label: 'Running net movement',
        style: MetricStyle.Line,
        unit: MetricUnit.Euros,
        value: (point) => point.cumulativeNet,
    },
];

const invoiceMetrics: readonly AccountingMetric<MutationPeriod>[] = [
    {
        color: 'var(--chart-1)',
        key: MetricKey.Sales,
        label: 'Sales invoices',
        style: MetricStyle.Bar,
        unit: MetricUnit.Euros,
        value: (point) => point.sales,
    },
    {
        color: 'var(--chart-3)',
        key: MetricKey.Purchases,
        label: 'Purchase invoices',
        style: MetricStyle.Bar,
        unit: MetricUnit.Euros,
        value: (point) => point.purchases,
    },
];

type MutationView = ReturnType<typeof analyzeMutationActivity>;

export function AccountingBookingCharts({
    history,
    view,
}: {
    readonly history: MutationHistory;
    readonly view: MutationView;
}) {
    const ledgerById = new Map(
        history.ledgerNames.map((ledger) => [ledger.id, ledger]),
    );
    return (
        <div className="grid gap-6">
            <AccountingChart
                description={
                    history.coverage === MutationHistoryCoverage.AllMutations
                        ? 'Every mutation in the selected dates, including general journals.'
                        : 'Purchase and external sales invoices supplied by this connection.'
                }
                metrics={[countMetric]}
                points={view.series}
                title="Booking activity"
            />
            <div className="grid gap-6 lg:grid-cols-2">
                <AccountingRanking
                    description="Number of mutations of each booking type."
                    items={view.byType.map(({ count, kind }) => ({
                        id: kind,
                        label: kind,
                        value: count,
                    }))}
                    title="Mutation types"
                    unit={MetricUnit.Count}
                />
                <AccountingRanking
                    description="Number of mutations assigned to each primary ledger."
                    items={view.byLedger.map(({ count, ledgerId }) => {
                        if (ledgerId === null) {
                            return {
                                id: 'unassigned',
                                label: 'Unassigned ledger',
                                value: count,
                            };
                        }
                        const ledger = ledgerById.get(ledgerId);
                        return {
                            id: ledgerId,
                            label:
                                ledger === undefined
                                    ? `Ledger ${ledgerId}`
                                    : `${ledger.code} · ${ledger.name}`,
                            value: count,
                        };
                    })}
                    title="Most active ledgers"
                    unit={MetricUnit.Count}
                />
            </div>
            {view.total.missingInvoiceAmounts > 0 && (
                <MissingAmounts
                    count={view.total.missingInvoiceAmounts}
                    label="invoice entries"
                />
            )}
            {view.total.invoiceCount > view.total.missingInvoiceAmounts && (
                <AccountingChart
                    description="Invoices by issue date. Payments are shown in recorded money movement."
                    metrics={invoiceMetrics}
                    points={view.series}
                    title="Invoice activity"
                />
            )}
        </div>
    );
}

export function AccountingOverview({ view }: { readonly view: MutationView }) {
    const { series, total } = view;
    const hasCashAmounts = total.cashCount > total.missingCashAmounts;
    return (
        <div className="grid gap-6">
            <AccountingStats
                stats={[
                    {
                        label: RECORDED_RECEIVED,
                        unit: MetricUnit.Euros,
                        value: hasCashAmounts ? total.received : null,
                    },
                    {
                        label: RECORDED_SENT,
                        unit: MetricUnit.Euros,
                        value: hasCashAmounts ? total.sent : null,
                    },
                    {
                        label: RECORDED_NET,
                        unit: MetricUnit.Euros,
                        value: hasCashAmounts ? total.net : null,
                    },
                    {
                        label: BOOKINGS,
                        unit: MetricUnit.Count,
                        value: total.count,
                    },
                ]}
            />
            {total.missingCashAmounts > 0 && (
                <MissingAmounts
                    count={total.missingCashAmounts}
                    label="payment entries"
                />
            )}
            {hasCashAmounts ? (
                <>
                    <AccountingChart
                        description="Invoice payments and direct money movements by booking date. Transfers and signed corrections can be included."
                        metrics={recordedMetrics}
                        points={series}
                        title="Recorded money movement"
                    />
                    <AccountingChart
                        description="Running sum of recorded receipts less payments from the start of this period."
                        metrics={cumulativeMetrics}
                        points={series}
                        title={RECORDED_NET}
                    />
                </>
            ) : (
                <ToolPanel title="Recorded money movement">
                    <EmptyState
                        description="Payment amounts appear when the provider supplies them for the selected dates."
                        title="No payment amounts"
                    />
                </ToolPanel>
            )}
        </div>
    );
}

function MissingAmounts({
    count,
    label,
}: {
    readonly count: number;
    readonly label: string;
}) {
    return (
        <InfoNote>
            {formatCount(count)} {label} without an amount in euros. Totals use
            entries with known amounts.
        </InfoNote>
    );
}
