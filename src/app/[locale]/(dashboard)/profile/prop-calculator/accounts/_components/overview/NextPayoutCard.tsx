import { CalendarClock } from 'lucide-react';
import { memo } from 'react';

import { SimulationFailureNotice } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/SimulationFailureNotice';
import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import {
    PENDING_FIGURE,
    UNAVAILABLE_FIGURE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    type DataTableColumn,
    dataTableExpanderColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { Spinner } from '~/components/ui/spinner';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { AccountFromStateDetails } from './AccountFromStateDetails';
import {
    type AccountFromStateModel,
    AccountFromStateViewKind,
} from './accountFromStateModel';
import {
    type NextPayoutCardModel,
    type NextPayoutCardRow,
} from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

export const NextPayoutCard = memo(function NextPayoutCard({
    model,
}: {
    readonly model: NextPayoutCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { t: engineT } = useText('propEngine');
    if (!isPending && model.rows.length === 0) {
        return (
            <OverviewEmptyPanel
                action={<EnterBalancesButton />}
                description={model.statusNote ?? undefined}
                icon={CalendarClock}
                section={OverviewSectionId.NextPayout}
                title={t('fromState.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            hasCalculatedFigures
            info={infoLinesOf(model.disclosures)}
            section={OverviewSectionId.NextPayout}
        >
            <OverviewTable
                columns={nextPayoutColumns(
                    t,
                    toolsT,
                    engineT('advisor.nextPayout.payoutAfterSnapshot'),
                )}
                data={[...model.rows]}
                getRowCanExpand={() => true}
                initialSorting={[{ desc: false, id: NextPayoutColumn.Account }]}
                kind={DataTableKind.Comparison}
                renderExpanded={({ original }) => (
                    <div className="px-(--table-gutter) py-4 whitespace-normal">
                        <NextPayoutDetails row={original} />
                    </div>
                )}
                rowId={(row) => row.accountId}
            />
        </OverviewPanel>
    );
});

enum NextPayoutColumn {
    Account = 'account',
    CreditFree = 'credit-free',
    Lost = 'lost',
    Time = 'time',
}

function cellsOf(
    t: OverviewText['t'],
    row: NextPayoutCardRow,
): {
    readonly creditFree: string;
    readonly lost: string;
    readonly time: string;
} {
    const { view } = row;
    switch (view.kind) {
        case AccountFromStateViewKind.Failed:
        case AccountFromStateViewKind.Refused: {
            return {
                creditFree: UNAVAILABLE_FIGURE,
                lost: UNAVAILABLE_FIGURE,
                time: UNAVAILABLE_FIGURE,
            };
        }
        case AccountFromStateViewKind.Pending: {
            return {
                creditFree: PENDING_FIGURE,
                lost: PENDING_FIGURE,
                time: PENDING_FIGURE,
            };
        }
        case AccountFromStateViewKind.Ready: {
            return readyCellsOf(t, view.model);
        }
    }
}

function failureOf({ view }: NextPayoutCardRow): string | undefined {
    return view.kind === AccountFromStateViewKind.Failed ||
        view.kind === AccountFromStateViewKind.Refused
        ? view.reason
        : undefined;
}

function nextPayoutColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
    balanceNeeded: string,
): DataTableColumn<NextPayoutCardRow>[] {
    return [
        dataTableExpanderColumn<NextPayoutCardRow>(),
        {
            accessorFn: (row) => row.label,
            cell: ({ row: { original: row } }) => (
                <>
                    {row.label}
                    <span className="block text-xs font-normal text-muted-foreground">
                        {row.plan}
                    </span>
                </>
            ),
            header: t('columns.account'),
            id: NextPayoutColumn.Account,
            meta: { isLongText: true, isRowHeader: true },
        },
        {
            accessorFn: (row) => readySortValuesOf(row)?.creditFree,
            cell: ({ row }) => (
                <FigureText
                    reason={failureOf(row.original)}
                    text={cellsOf(t, row.original).creditFree}
                />
            ),
            header: t('fromState.valueCreditFree'),
            id: NextPayoutColumn.CreditFree,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => readySortValuesOf(row)?.calendarDays,
            cell: ({ row }) => {
                const { time } = cellsOf(t, row.original);
                return time === balanceNeeded ? (
                    <Link
                        className="font-medium underline underline-offset-4"
                        href={routes.propCalculator.accounts.review}
                    >
                        {t('fromState.balanceFirst')}
                    </Link>
                ) : (
                    <FigureText
                        reason={
                            failureOf(row.original) ??
                            toolsT('missingReason.accountLostChance')
                        }
                        text={time}
                    />
                );
            },
            header: t('fromState.expectedTime'),
            id: NextPayoutColumn.Time,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) =>
                readySortValuesOf(row)?.accountLostBeforePayout,
            cell: ({ row }) => (
                <FigureText
                    reason={
                        failureOf(row.original) ??
                        (cellsOf(t, row.original).time === balanceNeeded
                            ? `${t('fromState.balanceFirst')}.`
                            : toolsT('missingReason.accountLostChance'))
                    }
                    text={cellsOf(t, row.original).lost}
                />
            ),
            header: t('fromState.accountLostFirst'),
            id: NextPayoutColumn.Lost,
            meta: { align: DataTableAlign.End },
        },
    ];
}

function NextPayoutDetails({ row }: { readonly row: NextPayoutCardRow }) {
    const { t } = useText('propOverview');
    const { view } = row;
    switch (view.kind) {
        case AccountFromStateViewKind.Failed:
        case AccountFromStateViewKind.Refused: {
            return <SimulationFailureNotice message={view.reason} />;
        }
        case AccountFromStateViewKind.Pending: {
            return (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Spinner aria-hidden className="size-4" />
                    {t('shared.pending')}
                </p>
            );
        }
        case AccountFromStateViewKind.Ready: {
            return (
                <AccountFromStateDetails hasSummaryAbove model={view.model} />
            );
        }
    }
}

function readyCellsOf(t: OverviewText['t'], model: AccountFromStateModel) {
    return {
        creditFree: model.value.creditFree,
        lost:
            model.nextPayout?.accountLostBeforePayout ??
            t('fromState.notFunded'),
        time: model.nextPayout?.calendarDays ?? t('fromState.notFunded'),
    };
}

function readySortValuesOf({
    view,
}: NextPayoutCardRow): AccountFromStateModel['sortValues'] | null {
    return view.kind === AccountFromStateViewKind.Ready
        ? view.model.sortValues
        : null;
}
