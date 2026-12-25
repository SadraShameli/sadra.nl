import { Gauge } from 'lucide-react';
import { memo } from 'react';

import { EnterBalancesButton } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/EnterBalancesButton';
import { figureColumns } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    DataTableCardPriority,
    DataTableKind,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { LeftOutAccounts } from './LeftOutAccounts';
import {
    type CushionBoardCardModel,
    isAwaitingOnlySnapshots,
} from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';

enum CushionBoardCardColumn {
    Account = 'account',
    AsOf = 'as-of',
    Cushion = 'cushion',
    Floor = 'floor',
    LossesLeft = 'losses-left',
}

interface CushionBoardLine extends CushionBoardRow {
    readonly isHeading: boolean;
}

type CushionBoardRow = CushionBoardCardModel['rows'][number];

export const CushionBoardCard = memo(function CushionBoardCard({
    model,
}: {
    readonly model: CushionBoardCardModel;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const { t: toolsT } = useText('propTools');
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
    const missingFloor = toolsT('missingReason.liveFloor');
    return (
        <OverviewPanel
            info={model.disclosure}
            section={OverviewSectionId.CushionBoard}
        >
            {(isPending || model.rows.length > 0) && (
                <OverviewTable<CushionBoardLine>
                    columns={figureColumns<CushionBoardLine>(
                        [
                            {
                                header: t('columns.account'),
                                id: CushionBoardCardColumn.Account,
                                isRowHeader: true,
                                textOf: (row) => row.account,
                            },
                            {
                                align: DataTableAlign.End,
                                cardPriority: DataTableCardPriority.Main,
                                header: t('columns.cushion'),
                                id: CushionBoardCardColumn.Cushion,
                                missingReason: missingFloor,
                                textOf: (row) => row.cushion,
                            },
                            {
                                align: DataTableAlign.End,
                                cardPriority: DataTableCardPriority.Main,
                                header: t('boards.cushion.lossesLeft'),
                                id: CushionBoardCardColumn.LossesLeft,
                                missingReason: t(
                                    'boards.cushion.lossesUnknown',
                                ),
                                textOf: (row) => row.lossesLeft,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('boards.cushion.floor'),
                                id: CushionBoardCardColumn.Floor,
                                missingReason: missingFloor,
                                textOf: (row) => row.floor,
                            },
                            {
                                align: DataTableAlign.End,
                                header: t('columns.asOf'),
                                id: CushionBoardCardColumn.AsOf,
                                textOf: (row) => format.date(row.asOf),
                            },
                        ],
                        model.rows.map((row) => ({ ...row, isHeading: false })),
                        { isLoading: isPending },
                    )}
                    data={linesOf(model.rows)}
                    kind={DataTableKind.Sequence}
                    rowGroupHeading={(row) =>
                        row.isHeading ? row.basis : undefined
                    }
                    rowId={(row) => row.key}
                />
            )}
            <LeftOutAccounts accounts={model.unavailable} />
        </OverviewPanel>
    );
});

function linesOf(rows: readonly CushionBoardRow[]): CushionBoardLine[] {
    return Map.groupBy(rows, (row) => row.basis)
        .values()
        .flatMap((group) => {
            const [first] = group;
            return first === undefined
                ? []
                : [
                      { ...first, isHeading: true, key: `${first.key}-stage` },
                      ...group.map((row) => ({ ...row, isHeading: false })),
                  ];
        })
        .toArray();
}
