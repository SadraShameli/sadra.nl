'use client';

import { Building2 } from 'lucide-react';
import { memo, useMemo, useState } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
} from '~/components/ui/data-table';
import { DataTableColumnsMenuPlace } from '~/components/ui/data-table-columns-menu';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { routes } from '~/lib/site/routes';

import { type CostCardModel, type FirmReturnsCardModel } from './overviewModel';
import {
    infoLinesOf,
    OverviewEmptyPanel,
    OverviewPanel,
} from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum FirmReturnsColumn {
    AccountsWithPayout = 'accounts-with-payout',
    Attempts = 'attempts',
    CostPerAttempt = 'cost-per-attempt',
    Discount = 'discount',
    Firm = 'firm',
    FirstPayout = 'first-payout',
    Funded = 'funded',
    ImpliedAttempts = 'implied-attempts',
    LastPayout = 'last-payout',
    Multiple = 'multiple',
    Net = 'net',
    Payouts = 'payouts',
    Retries = 'retries',
    Spend = 'spend',
    Verdict = 'verdict',
}

type FirmFigures = FirmReturnsCardModel['rows'][number];

interface FirmReturnRow extends FirmFigures {
    readonly costs: CostCardModel['byFirmAttemptCost'][number] | undefined;
    readonly discount: CostCardModel['discountsByFirm'][number] | undefined;
}

type NumericKey = Exclude<
    keyof FirmReturnRow['sortValues'],
    'firstPayoutOn' | 'lastPayoutOn'
>;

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
        numericColumn(
            FirmReturnsColumn.Attempts,
            t('costs.attempts'),
            'attempts',
            spendReason,
        ),
        {
            accessorFn: (row) => row.costs?.sortValues.costPerAttempt,
            cell: ({ row: { original: row } }) => (
                <FigureText
                    reason={toolsT('missingReason.attemptResult')}
                    text={row.costs?.costPerAttempt ?? format.notApplicable}
                />
            ),
            header: t('columns.costPerAttempt'),
            id: FirmReturnsColumn.CostPerAttempt,
            meta: { align: DataTableAlign.End },
        },
        numericColumn(
            FirmReturnsColumn.Funded,
            t('columns.funded'),
            'fundedAccounts',
            spendReason,
        ),
        {
            accessorFn: (row) => row.costs?.sortValues.impliedAttempts,
            cell: ({ row: { original: row } }) => (
                <FigureText
                    reason={toolsT('missingReason.impliedAttempts')}
                    text={row.costs?.impliedAttempts ?? format.notApplicable}
                />
            ),
            header: t('columns.impliedAttempts'),
            id: FirmReturnsColumn.ImpliedAttempts,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.costs?.sortValues.retryFeeAttempts,
            cell: ({ row: { original: row } }) =>
                row.costs?.retryFeeAttempts ?? '0',
            header: t('costs.retries'),
            id: FirmReturnsColumn.Retries,
            meta: { align: DataTableAlign.End },
        },
        {
            accessorFn: (row) => row.discount?.sortValues.discount,
            cell: ({ row: { original: row } }) => (
                <FigureText
                    reason={t('costs.noDiscount')}
                    text={row.discount?.discount ?? format.notApplicable}
                />
            ),
            header: t('costs.discount'),
            id: FirmReturnsColumn.Discount,
            meta: { align: DataTableAlign.End },
        },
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

const HIDDEN_AT_FIRST: Readonly<Partial<Record<FirmReturnsColumn, false>>> = {
    [FirmReturnsColumn.AccountsWithPayout]: false,
    [FirmReturnsColumn.Discount]: false,
    [FirmReturnsColumn.FirstPayout]: false,
    [FirmReturnsColumn.ImpliedAttempts]: false,
    [FirmReturnsColumn.LastPayout]: false,
    [FirmReturnsColumn.Retries]: false,
    [FirmReturnsColumn.Verdict]: false,
};

export const FirmReturnsCard = memo(function FirmReturnsCard({
    cost,
    model,
    notices,
}: {
    readonly cost: CostCardModel;
    readonly model: FirmReturnsCardModel;
    readonly notices: readonly string[];
}) {
    const isPending = useIsPagePending();
    const [columnsPlace, setColumnsPlace] = useState<HTMLElement | null>(null);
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
    const rows: FirmReturnRow[] = model.rows.map((row) => ({
        ...row,
        costs: cost.byFirmAttemptCost.find(({ key }) => key === row.key),
        discount: cost.discountsByFirm.find(({ key }) => key === row.key),
    }));
    const noted = model.rows.filter((row) => row.coverageNote !== null);
    return (
        <OverviewPanel
            actions={
                <>
                    <DataTableColumnsMenuPlace ref={setColumnsPlace} />
                    <Button asChild size="sm" variant="outline">
                        <Link href={routes.propCalculator.accounts.firms}>
                            {t('firms.openRoster')}
                        </Link>
                    </Button>
                </>
            }
            info={infoLinesOf([t('attempts.countingNote'), ...notices])}
            section={OverviewSectionId.FirmReturns}
        >
            <OverviewTable
                columns={columns}
                columnsMenuPlace={columnsPlace}
                data={rows}
                hasColumnsMenu
                initialColumnVisibility={HIDDEN_AT_FIRST}
                initialSorting={[{ desc: true, id: FirmReturnsColumn.Spend }]}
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
