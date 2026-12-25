import { CalendarRange } from 'lucide-react';
import { memo } from 'react';

import { FigureText } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/FigureText';
import { hasFigure } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { useIsPagePending } from '~/components/PendingPage';
import {
    DataTableAlign,
    type DataTableColumn,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { useText } from '~/lib/i18n/useText';

import { type RepeatabilityCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';
import { OverviewTable } from './OverviewTable';
import { type OverviewText } from './OverviewText';

enum RepeatabilityColumn {
    Figure = 'figure',
    Overall = 'overall',
    PerSlot = 'per-slot',
}

interface RepeatabilityLine {
    readonly key: string;
    readonly label: string;
    readonly overall: string;
    readonly perSlot: string;
}

const PENDING_LINES = 6;

export const RepeatabilityCard = memo(function RepeatabilityCard({
    model,
}: {
    readonly model: RepeatabilityCardModel;
}) {
    const isPending = useIsPagePending();
    const text = useText('propOverview');
    const { t } = text;
    if (!isPending && model.overall === null && model.perSlot === null) {
        return (
            <OverviewEmptyPanel
                icon={CalendarRange}
                section={OverviewSectionId.Repeatability}
                title={t('repeatability.emptyTitle')}
            />
        );
    }
    return (
        <OverviewPanel
            info={model.basisNote}
            section={OverviewSectionId.Repeatability}
        >
            <OverviewTable
                columns={[
                    {
                        cell: ({ row }) => row.original.label,
                        header: t('repeatability.figure'),
                        id: RepeatabilityColumn.Figure,
                        meta: { isLongText: true, isRowHeader: true },
                    },
                    figureColumn(
                        t('repeatability.overall'),
                        RepeatabilityColumn.Overall,
                        t('shared.tooFew'),
                        (row) => row.overall,
                    ),
                    figureColumn(
                        t('repeatability.perSlot'),
                        RepeatabilityColumn.PerSlot,
                        t('shared.tooFew'),
                        (row) => row.perSlot,
                    ),
                ]}
                data={linesOf(text, model)}
                kind={DataTableKind.Sequence}
                narrowLayout={DataTableNarrowLayout.Scroll}
                rowId={(row) => row.key}
                skeletonRows={PENDING_LINES}
            />
        </OverviewPanel>
    );
});

function figureColumn(
    header: string,
    id: RepeatabilityColumn,
    reason: string,
    textOf: (row: RepeatabilityLine) => string,
): DataTableColumn<RepeatabilityLine> {
    return {
        cell: ({ row }) => (
            <FigureText reason={reason} text={textOf(row.original)} />
        ),
        header,
        id,
        meta: { align: DataTableAlign.End },
    };
}

function linesOf(
    { format, t }: OverviewText,
    { overall, perSlot }: RepeatabilityCardModel,
): RepeatabilityLine[] {
    type RepeatabilityStatsRow = NonNullable<RepeatabilityCardModel['overall']>;
    const line = (
        key: string,
        label: string,
        figureOf: (stats: RepeatabilityStatsRow) => null | string,
    ): RepeatabilityLine => ({
        key,
        label,
        overall:
            (overall === null ? null : figureOf(overall)) ??
            format.notApplicable,
        perSlot:
            (perSlot === null ? null : figureOf(perSlot)) ??
            format.notApplicable,
    });
    return [
        line('mean', t('repeatability.mean'), (stats) => stats.mean),
        line('best', t('repeatability.best'), (stats) => stats.best),
        line('worst', t('repeatability.worst'), (stats) => stats.worst),
        line(
            'deviation',
            t('repeatability.deviation'),
            (stats) => stats.standardDeviation,
        ),
        line(
            'share-positive',
            t('repeatability.sharePositive'),
            (stats) => stats.sharePositive,
        ),
        line(
            'share-target',
            t('repeatability.shareTarget'),
            (stats) => stats.shareAtOrAboveTarget,
        ),
        line('months', t('repeatability.months'), (stats) => stats.count),
    ].filter((row) => hasFigure(row.overall) || hasFigure(row.perSlot));
}
