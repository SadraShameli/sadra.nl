'use client';

import { Building2 } from 'lucide-react';
import { memo, useMemo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type FirmReturnsCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';
import { SampleBadge } from './SampleBadge';

enum FirmReturnsColumn {
    AccountsWithPayout = 'accounts-with-payout',
    Attempts = 'attempts',
    Firm = 'firm',
    FirstPayout = 'first-payout',
    Funded = 'funded',
    LastPayout = 'last-payout',
    Multiple = 'multiple',
    Net = 'net',
    Payouts = 'payouts',
    Spend = 'spend',
    Verdict = 'verdict',
}

type FirmReturnRow = FirmReturnsCardModel['rows'][number];

type NumericKey = Exclude<
    keyof FirmReturnRow['sortValues'],
    'firstPayoutOn' | 'lastPayoutOn'
>;

function badgedColumn(
    id: FirmReturnsColumn,
    header: string,
    key: 'attempts' | 'fundedAccounts',
    missingReason: string,
    level: (row: FirmReturnRow) => FirmReturnRow['attemptsSampleLevel'],
): DataTableColumn<FirmReturnRow> {
    return {
        ...numericColumn(id, header, key, missingReason),
        cell: ({ row: { original: row } }) => (
            <span className="inline-flex items-center gap-1.5">
                {row[key]}
                <SampleBadge level={level(row)} />
            </span>
        ),
    };
}

function firmReturnsColumns(
    { format, t }: OverviewText,
    toolsT: ToolsText['t'],
): DataTableColumn<FirmReturnRow>[] {
    const spendReason = toolsT('missingReason.firmSpend');
    return [
        {
            accessorFn: (row) => row.firm,
            header: t('columns.firm'),
            id: FirmReturnsColumn.Firm,
            meta: { isRowHeader: true },
            sortFn: (a, b) =>
                format.collator.compare(a.original.firm, b.original.firm),
        },
        numericColumn(
            FirmReturnsColumn.Spend,
            t('columns.spend'),
            'spend',
            spendReason,
        ),
        numericColumn(
            FirmReturnsColumn.Payouts,
            t('columns.payouts'),
            'payouts',
            spendReason,
        ),
        numericColumn(
            FirmReturnsColumn.Net,
            t('columns.net'),
            'net',
            spendReason,
        ),
        numericColumn(
            FirmReturnsColumn.Multiple,
            t('columns.multiple'),
            'multiple',
            spendReason,
        ),
        badgedColumn(
            FirmReturnsColumn.Attempts,
            t('columns.attempts'),
            'attempts',
            spendReason,
            (row) => row.attemptsSampleLevel,
        ),
        badgedColumn(
            FirmReturnsColumn.Funded,
            t('columns.funded'),
            'fundedAccounts',
            spendReason,
            (row) => row.fundedSampleLevel,
        ),
        {
            accessorFn: (row) => row.sortValues.accountsWithPayout,
            cell: ({ row: { original: row } }) => row.accountsWithPayout,
            header: t('firmReturns.accountsWithPayout'),
            id: FirmReturnsColumn.AccountsWithPayout,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.sortValues.firstPayoutOn,
            cell: ({ row: { original: row } }) => (
                <FigureText
                    className="tabular-nums"
                    reason={toolsT('missingReason.firmPayoutDate')}
                    text={row.firstPayoutOn}
                />
            ),
            header: t('columns.firstPayout'),
            id: FirmReturnsColumn.FirstPayout,
        },
        {
            accessorFn: (row) => row.sortValues.lastPayoutOn,
            cell: ({ row: { original: row } }) => (
                <FigureText
                    className="tabular-nums"
                    reason={toolsT('missingReason.firmPayoutDate')}
                    text={row.lastPayoutOn}
                />
            ),
            header: t('firmReturns.lastPayout'),
            id: FirmReturnsColumn.LastPayout,
        },
        {
            accessorFn: (row) => row.verdict,
            cell: ({ row: { original: row } }) => (
                <span className="text-muted-foreground">{row.verdict}</span>
            ),
            header: t('firmReturns.verdictHeader'),
            id: FirmReturnsColumn.Verdict,
        },
    ];
}

function numericColumn(
    id: FirmReturnsColumn,
    header: string,
    key: NumericKey,
    missingReason: string,
): DataTableColumn<FirmReturnRow> {
    return {
        accessorFn: (row) => row.sortValues[key],
        cell: ({ row: { original: row } }) => (
            <FigureText reason={missingReason} text={row[key]} />
        ),
        header,
        id,
        meta: { align: DataTableAlign.End },
    };
}

export const FirmReturnsCard = memo(function FirmReturnsCard({
    model,
}: {
    readonly model: FirmReturnsCardModel;
}) {
    const isPending = useIsPagePending();
    const text = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { t } = text;
    const columns = useMemo(
        () => firmReturnsColumns(text, toolsT),
        [text, toolsT],
    );
    if (!isPending && model.rows.length === 0) {
        return (
            <OverviewEmptyPanel
                icon={Building2}
                section={OverviewSectionId.FirmReturns}
                title={t('firmReturns.emptyTitle')}
            />
        );
    }
    const noted = model.rows.filter((row) => row.coverageNote !== null);
    return (
        <OverviewPanel section={OverviewSectionId.FirmReturns}>
            <OverviewTable
                columns={columns}
                data={[...model.rows]}
                initialSorting={[{ desc: false, id: FirmReturnsColumn.Firm }]}
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
            {noted.length > 0 && (
                <ul
                    aria-label={t('firmReturns.coverageLabel')}
                    className="flex flex-col gap-1 text-xs text-muted-foreground"
                >
                    {noted.map((row) => (
                        <li key={row.key}>
                            {row.firm}: {row.coverageNote}
                        </li>
                    ))}
                </ul>
            )}
        </OverviewPanel>
    );
});
