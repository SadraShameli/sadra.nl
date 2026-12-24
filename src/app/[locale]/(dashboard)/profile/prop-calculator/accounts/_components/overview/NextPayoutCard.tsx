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
import { PendingSentence } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/PendingSentence';
import { useIsPagePending } from '~/components/PendingPage';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '~/components/ui/accordion';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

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
            info={infoLinesOf(model.disclosures)}
            isComputing={model.rows.some(
                (row) => row.view.kind === AccountFromStateViewKind.Pending,
            )}
            section={OverviewSectionId.NextPayout}
        >
            <OverviewTable
                columns={nextPayoutColumns(t, toolsT)}
                data={[...model.rows]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.accountId}
            />
            <Accordion type="multiple">
                {isPending && <PendingRowNotes />}
                {model.rows.map((row) => (
                    <NextPayoutRowNotes key={row.accountId} row={row} />
                ))}
            </Accordion>
        </OverviewPanel>
    );
});

enum NextPayoutColumn {
    Account = 'account',
    CreditFree = 'credit-free',
    CreditInclusive = 'credit-inclusive',
    Lost = 'lost',
    Plan = 'plan',
    Time = 'time',
}

function cellsOf(
    t: OverviewText['t'],
    row: NextPayoutCardRow,
): {
    readonly creditFree: string;
    readonly creditInclusive: string;
    readonly lost: string;
    readonly time: string;
} {
    const { view } = row;
    switch (view.kind) {
        case AccountFromStateViewKind.Failed:
        case AccountFromStateViewKind.Refused: {
            return {
                creditFree: UNAVAILABLE_FIGURE,
                creditInclusive: UNAVAILABLE_FIGURE,
                lost: UNAVAILABLE_FIGURE,
                time: UNAVAILABLE_FIGURE,
            };
        }
        case AccountFromStateViewKind.Pending: {
            return {
                creditFree: PENDING_FIGURE,
                creditInclusive: PENDING_FIGURE,
                lost: PENDING_FIGURE,
                time: PENDING_FIGURE,
            };
        }
        case AccountFromStateViewKind.Ready: {
            return readyCellsOf(t, view.model);
        }
    }
}

function nextPayoutColumns(
    t: OverviewText['t'],
    toolsT: ToolsText['t'],
): DataTableColumn<NextPayoutCardRow>[] {
    return [
        {
            accessorFn: (row) => row.label,
            cell: ({ row: { original: row } }) => row.label,
            header: t('columns.account'),
            id: NextPayoutColumn.Account,
            meta: { isRowHeader: true },
        },
        {
            accessorFn: (row) => row.plan,
            cell: ({ row: { original: row } }) => row.plan,
            header: t('columns.plan'),
            id: NextPayoutColumn.Plan,
        },
        {
            accessorFn: (row) => readySortValuesOf(row)?.creditFree,
            cell: ({ row }) => (
                <FigureText
                    reason={toolsT('missingReason.engine')}
                    text={cellsOf(t, row.original).creditFree}
                />
            ),
            header: t('fromState.valueCreditFree'),
            id: NextPayoutColumn.CreditFree,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => readySortValuesOf(row)?.creditInclusive,
            cell: ({ row }) => (
                <FigureText
                    reason={toolsT('missingReason.engine')}
                    text={cellsOf(t, row.original).creditInclusive}
                />
            ),
            header: t('fromState.valueWithCredit'),
            id: NextPayoutColumn.CreditInclusive,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => readySortValuesOf(row)?.calendarDays,
            cell: ({ row }) => (
                <FigureText
                    reason={toolsT('missingReason.engine')}
                    text={cellsOf(t, row.original).time}
                />
            ),
            header: t('fromState.expectedTime'),
            id: NextPayoutColumn.Time,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) =>
                readySortValuesOf(row)?.accountLostBeforePayout,
            cell: ({ row }) => (
                <FigureText
                    reason={toolsT('missingReason.accountLostChance')}
                    text={cellsOf(t, row.original).lost}
                />
            ),
            header: t('fromState.accountLostFirst'),
            id: NextPayoutColumn.Lost,
            meta: { align: DataTableAlign.End },
        },
    ];
}

function NextPayoutRowNotes({ row }: { readonly row: NextPayoutCardRow }) {
    const { t } = useText('propOverview');
    const { view } = row;
    switch (view.kind) {
        case AccountFromStateViewKind.Failed:
        case AccountFromStateViewKind.Refused: {
            return (
                <SimulationFailureNotice
                    message={`${row.label}: ${view.reason}`}
                />
            );
        }
        case AccountFromStateViewKind.Pending: {
            return (
                <AccordionItem disabled value={row.accountId}>
                    <AccordionTrigger>
                        {t('fromState.ownState', { account: row.label })}
                    </AccordionTrigger>
                </AccordionItem>
            );
        }
        case AccountFromStateViewKind.Ready: {
            return (
                <AccordionItem value={row.accountId}>
                    <AccordionTrigger>
                        {t('fromState.ownState', { account: row.label })}
                    </AccordionTrigger>
                    <AccordionContent>
                        <AccountFromStateDetails model={view.model} />
                    </AccordionContent>
                </AccordionItem>
            );
        }
    }
}

function PendingRowNotes() {
    const { t } = useText('propOverview');
    return (
        <AccordionItem disabled value="pending">
            <AccordionTrigger>
                <span>
                    <PendingSentence
                        className="w-28"
                        write={(account) =>
                            t('fromState.ownState', { account })
                        }
                    />
                </span>
            </AccordionTrigger>
        </AccordionItem>
    );
}

function readyCellsOf(t: OverviewText['t'], model: AccountFromStateModel) {
    return {
        creditFree: model.value.creditFree,
        creditInclusive: model.value.creditInclusive,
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
