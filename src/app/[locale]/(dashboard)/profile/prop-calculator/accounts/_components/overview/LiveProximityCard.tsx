import { Radar } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type LiveProximityCardModel } from './overviewModel';
import { InfoStack, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum FirmWideTriggerColumn {
    Firm = 'firm',
    FirmWideTrigger = 'firm-wide-trigger',
    PaidPayoutsSince = 'paid-payouts-since',
    PayoutsLeft = 'payouts-left',
    RequestedPayouts = 'requested-payouts',
    Since = 'since',
    Source = 'source',
}

enum PerAccountTriggerColumn {
    Account = 'account',
    PaidPayouts = 'paid-payouts',
    PayoutsLeft = 'payouts-left',
    PerAccountTrigger = 'per-account-trigger',
    Plan = 'plan',
    RequestedPayouts = 'requested-payouts',
    Source = 'source',
}

export const LiveProximityCard = memo(function LiveProximityCard({
    model,
}: {
    readonly model: LiveProximityCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const isEmpty =
        !isPending &&
        model.firms.length === 0 &&
        model.accounts.length === 0 &&
        model.singleDayFacts.length === 0 &&
        model.unlistedNote === null;
    return (
        <OverviewPanel
            info={
                <InfoStack>
                    <p>{model.disclosure}</p>
                    {model.unmeasuredNote !== null && (
                        <p>{model.unmeasuredNote}</p>
                    )}
                </InfoStack>
            }
            section={OverviewSectionId.LiveProximity}
        >
            {isEmpty && (
                <EmptyState
                    icon={Radar}
                    size={EmptyStateSize.Compact}
                    title={t(
                        model.openFundedAccounts === 0
                            ? 'liveProximity.noAccount'
                            : 'liveProximity.noTrigger',
                    )}
                />
            )}
            {(isPending || model.firms.length > 0) && (
                <OverviewTable
                    aria-label={t('liveProximity.firmsLabel')}
                    columns={[
                        {
                            accessorFn: (row) => row.firm,
                            cell: ({ row }) => (
                                <FigureText text={row.original.firm} />
                            ),
                            header: t('columns.firm'),
                            id: FirmWideTriggerColumn.Firm,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.paidSinceLastLive,
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.paidSinceLastLive}
                                />
                            ),
                            header: t('liveProximity.paidSince'),
                            id: FirmWideTriggerColumn.PaidPayoutsSince,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.requestedSinceLastLive,
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.requestedSinceLastLive}
                                />
                            ),
                            header: t('columns.requestedPayouts'),
                            id: FirmWideTriggerColumn.RequestedPayouts,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sinceOn,
                            cell: ({ row }) => (
                                <FigureText text={row.original.since} />
                            ),
                            header: t('liveProximity.since'),
                            id: FirmWideTriggerColumn.Since,
                        },
                        {
                            accessorFn: (row) => row.sortValues.trigger,
                            cell: ({ row }) => (
                                <FigureText text={row.original.trigger} />
                            ),
                            header: t('liveProximity.firmTrigger'),
                            id: FirmWideTriggerColumn.FirmWideTrigger,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.remaining,
                            cell: ({ row }) => (
                                <FigureText text={row.original.remaining} />
                            ),
                            header: t('columns.payoutsLeft'),
                            id: FirmWideTriggerColumn.PayoutsLeft,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sourceText,
                            cell: ({ row }) => (
                                <span className="text-muted-foreground">
                                    {row.original.sourceText}
                                </span>
                            ),
                            header: t('columns.source'),
                            id: FirmWideTriggerColumn.Source,
                        },
                    ]}
                    data={[...model.firms]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.accounts.length > 0 && (
                <OverviewTable
                    aria-label={t('liveProximity.accountsLabel')}
                    columns={[
                        {
                            accessorFn: (row) => row.account,
                            cell: ({ row }) => (
                                <FigureText text={row.original.account} />
                            ),
                            header: t('columns.account'),
                            id: PerAccountTriggerColumn.Account,
                            meta: { isRowHeader: true },
                        },
                        {
                            accessorFn: (row) => row.plan,
                            cell: ({ row }) => (
                                <FigureText text={row.original.plan} />
                            ),
                            header: t('columns.plan'),
                            id: PerAccountTriggerColumn.Plan,
                        },
                        {
                            accessorFn: (row) => row.sortValues.paidPayouts,
                            cell: ({ row }) => (
                                <FigureText text={row.original.paidPayouts} />
                            ),
                            header: t('liveProximity.paidPayouts'),
                            id: PerAccountTriggerColumn.PaidPayouts,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) =>
                                row.sortValues.requestedPayouts,
                            cell: ({ row }) => (
                                <FigureText
                                    text={row.original.requestedPayouts}
                                />
                            ),
                            header: t('columns.requestedPayouts'),
                            id: PerAccountTriggerColumn.RequestedPayouts,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.trigger,
                            cell: ({ row }) => (
                                <FigureText text={row.original.trigger} />
                            ),
                            header: t('liveProximity.perAccountTrigger'),
                            id: PerAccountTriggerColumn.PerAccountTrigger,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sortValues.remaining,
                            cell: ({ row }) => (
                                <FigureText text={row.original.remaining} />
                            ),
                            header: t('columns.payoutsLeft'),
                            id: PerAccountTriggerColumn.PayoutsLeft,
                            meta: { align: DataTableAlign.End },
                        },
                        {
                            accessorFn: (row) => row.sourceText,
                            cell: ({ row }) => (
                                <span className="text-muted-foreground">
                                    {row.original.sourceText}
                                </span>
                            ),
                            header: t('columns.source'),
                            id: PerAccountTriggerColumn.Source,
                        },
                    ]}
                    data={[...model.accounts]}
                    kind={DataTableKind.Comparison}
                    rowId={(row) => row.key}
                />
            )}
            {model.singleDayFacts.length > 0 && (
                <ul
                    aria-label={t('liveProximity.singleDayLabel')}
                    className="flex list-disc flex-col gap-2 pl-5 text-sm"
                >
                    {model.singleDayFacts.map((fact) => (
                        <li key={fact.key}>
                            {fact.plan}: {fact.text}
                            <blockquote className="mt-1 border-l-2 border-border pl-3 text-xs text-muted-foreground">
                                {fact.quote}
                                <span className="block">
                                    {t('liveProximity.sourceChecked', {
                                        date: format.date(fact.fetchedOn),
                                        url: fact.source,
                                    })}
                                </span>
                            </blockquote>
                        </li>
                    ))}
                </ul>
            )}
            {model.unlistedNote !== null && (
                <p className="text-xs text-muted-foreground">
                    {model.unlistedNote}
                </p>
            )}
        </OverviewPanel>
    );
});
