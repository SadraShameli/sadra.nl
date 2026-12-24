import { Gauge } from 'lucide-react';
import { memo } from 'react';

import { type ToolsText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/_components/ToolsText';
import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import {
    type FigureColumn,
    figureColumns,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { useIsPagePending } from '~/components/PendingPage';
import { DataTableAlign, DataTableKind } from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import {
    type CushionBoardCardModel,
    isAwaitingOnlySnapshots,
} from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum CushionBoardCardColumn {
    Account = 'account',
    AsOf = 'as-of',
    Cushion = 'cushion',
    CushionInRiskUnits = 'cushion-in-risk-units',
    Floor = 'floor',
    Rank = 'rank',
    Stage = 'stage',
}

interface CushionBoardDisplayRow extends CushionBoardRow {
    readonly reason: null | string;
}

type CushionBoardRow = CushionBoardCardModel['rows'][number];

function cushionBoardColumns(
    { format, t }: OverviewText,
    toolsT: ToolsText['t'],
): readonly FigureColumn<CushionBoardDisplayRow>[] {
    return [
        {
            align: DataTableAlign.End,
            header: t('boards.cushion.rank'),
            id: CushionBoardCardColumn.Rank,
            sortValueOf: (row) => row.sortValues.rank,
            textOf: (row) => row.rank,
        },
        {
            header: t('columns.account'),
            id: CushionBoardCardColumn.Account,
            isRowHeader: true,
            sortValueOf: (row) => row.account,
            textOf: (row) => row.account,
        },
        {
            header: t('columns.stage'),
            id: CushionBoardCardColumn.Stage,
            reasonOf: (row) => row.reason ?? undefined,
            sortValueOf: (row) => (row.reason === null ? row.basis : null),
            textOf: (row) => row.basis,
        },
        {
            align: DataTableAlign.End,
            header: t('boards.cushion.floor'),
            id: CushionBoardCardColumn.Floor,
            missingReason: toolsT('missingReason.liveFloor'),
            reasonOf: (row) => row.reason ?? undefined,
            sortValueOf: (row) => row.sortValues.floor,
            textOf: (row) => row.floor,
        },
        {
            align: DataTableAlign.End,
            header: t('columns.cushion'),
            id: CushionBoardCardColumn.Cushion,
            missingReason: toolsT('missingReason.liveFloor'),
            reasonOf: (row) => row.reason ?? undefined,
            sortValueOf: (row) => row.sortValues.cushion,
            textOf: (row) => row.cushion,
        },
        {
            align: DataTableAlign.End,
            header: t('boards.cushion.ratioHeader'),
            id: CushionBoardCardColumn.CushionInRiskUnits,
            missingReason: toolsT('missingReason.liveRiskUnits'),
            reasonOf: (row) => row.reason ?? undefined,
            sortValueOf: (row) => row.sortValues.ratio,
            textOf: (row) => row.ratio,
        },
        {
            header: t('columns.asOf'),
            id: CushionBoardCardColumn.AsOf,
            sortValueOf: (row) => (row.asOf === '' ? null : row.asOf),
            textOf: (row) => (row.asOf === '' ? '' : format.date(row.asOf)),
        },
    ];
}

export const CushionBoardCard = memo(function CushionBoardCard({
    model,
}: {
    readonly model: CushionBoardCardModel;
}) {
    const isPending = useIsPagePending();
    const text = useText('propOverview');
    const { t: toolsT } = useText('propTools');
    const { format, t } = text;
    if (
        !isPending &&
        model.rows.length === 0 &&
        isAwaitingOnlySnapshots(model.unavailable)
    ) {
        return (
            <OverviewEmptyPanel
                action={<EnterBalancesButton />}
                description={t('boards.cushion.emptyDescription')}
                icon={Gauge}
                section={OverviewSectionId.CushionBoard}
                title={t('boards.cushion.emptyTitle')}
            />
        );
    }
    const rows: readonly CushionBoardDisplayRow[] = [
        ...model.rows.map((row) => ({ ...row, reason: null })),
        ...model.unavailable.map((row) => ({
            account: row.account,
            asOf: '',
            basis: format.notApplicable,
            cushion: format.notApplicable,
            floor: format.notApplicable,
            key: row.key,
            rank: '',
            ratio: format.notApplicable,
            reason: sentenceOf(row.reason),
            sortValues: { cushion: null, floor: null, rank: null, ratio: null },
        })),
    ];
    return (
        <OverviewPanel
            info={model.disclosure}
            section={OverviewSectionId.CushionBoard}
        >
            <OverviewTable
                columns={figureColumns(
                    cushionBoardColumns(text, toolsT),
                    rows,
                    {
                        isLoading: isPending,
                    },
                )}
                data={[...rows]}
                initialSorting={
                    !isPending && model.rows.length === 0
                        ? undefined
                        : [{ desc: false, id: CushionBoardCardColumn.Rank }]
                }
                kind={DataTableKind.Comparison}
                rowId={(row) => row.key}
            />
        </OverviewPanel>
    );
});
