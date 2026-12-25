'use client';

import { ListChecks } from 'lucide-react';
import { useMemo, useState } from 'react';

import { executionDeviationLabel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableKind,
    DataTableNarrowLayout,
} from '~/components/ui/data-table';
import { EmptyState } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    deviationFrequency,
    executionImpactByGrade,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

const SHOWN_DEVIATIONS = 5;

const FEWEST_COMPARED = 3;

const DEVIATIONS_CLASS = 'min-h-80 md:min-h-76';

const NUMBER_META = {
    kind: DataTableColumnKind.Number,
    pending: () => <SkeletonText className="w-8" />,
} as const;

type Cohort = ReturnType<typeof executionImpactByGrade>[number]['followed'];

export function ExecutionImpactPanel({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const text = useText('tradeChecklist');
    const { format, t } = text;
    const isPending = useIsPagePending();
    const impact = useMemo(
        () => executionImpactByGrade(assessments)[0],
        [assessments],
    );
    const deviations = useMemo(
        () => deviationFrequency(assessments),
        [assessments],
    );
    const [areAllShown, setAreAllShown] = useState(false);
    const columns = useMemo<
        DataTableColumn<ReturnType<typeof deviationFrequency>[number]>[]
    >(
        () => [
            {
                accessorFn: ({ deviation }) =>
                    executionDeviationLabel(t, deviation),
                header: t('analytics.deviation'),
                id: 'deviation',
                meta: { isLongText: true, isRowHeader: true },
            },
            {
                accessorKey: 'count',
                cell: ({ row }) => format.count(row.original.count),
                header: t('analytics.trades'),
                meta: NUMBER_META,
            },
            {
                accessorKey: 'winRate',
                cell: ({ row }) => format.percent(row.original.winRate),
                header: t('analytics.winRateShort'),
                meta: NUMBER_META,
            },
        ],
        [format, t],
    );
    const isComparable =
        isPending ||
        (impact !== undefined &&
            impact.followed.count >= FEWEST_COMPARED &&
            impact.deviated.count >= FEWEST_COMPARED);

    return (
        <div
            className={cn(
                'app-trade-checklist__execution-impact-panel',
                'grid gap-6 lg:grid-cols-2',
            )}
        >
            <div className="flex min-h-28 min-w-0 flex-col gap-2">
                <PanelSubheading>
                    {t('analytics.followedVersusDeviated')}
                </PanelSubheading>
                {impact !== undefined && isComparable ? (
                    <StatStrip
                        className="lg:flex-1 lg:*:h-[calc(100%+1px)]"
                        items={[
                            {
                                caption: cohortCaption(text, impact.followed),
                                id: 'followed-plan',
                                label: t('analytics.followedPlan'),
                                value: cohortWinRate(text, impact.followed),
                            },
                            {
                                caption: cohortCaption(text, impact.deviated),
                                id: 'deviated',
                                label: t('analytics.deviated'),
                                value: cohortWinRate(text, impact.deviated),
                            },
                        ]}
                        mostColumns={1}
                    />
                ) : (
                    <StatusRow
                        detail={t('analytics.cohortsMissingDetail')}
                        title={t('analytics.cohortsMissing')}
                        tone={StatusTone.Neutral}
                    />
                )}
            </div>

            <div className="flex min-w-0 flex-col gap-2">
                <PanelSubheading>
                    {t('analytics.deviationsTitle')}
                </PanelSubheading>
                {!isPending && deviations.length === 0 ? (
                    <EmptyState
                        className={DEVIATIONS_CLASS}
                        description={t('analytics.deviationsEmptyDescription')}
                        icon={ListChecks}
                        title={t('analytics.deviationsEmptyTitle')}
                    />
                ) : (
                    <div
                        className={cn(
                            'flex flex-col items-start gap-2',
                            DEVIATIONS_CLASS,
                        )}
                    >
                        <DataTable
                            aria-label={t('analytics.deviationsTitle')}
                            columns={columns}
                            data={
                                areAllShown
                                    ? deviations
                                    : deviations.slice(0, SHOWN_DEVIATIONS)
                            }
                            kind={DataTableKind.Sequence}
                            narrowLayout={DataTableNarrowLayout.Scroll}
                            rowId={({ deviation }) => deviation}
                            skeletonRows={SHOWN_DEVIATIONS}
                        />
                        {deviations.length > SHOWN_DEVIATIONS &&
                            !areAllShown && (
                                <Button
                                    onClick={() => setAreAllShown(true)}
                                    size="sm"
                                    type="button"
                                    variant="outline"
                                >
                                    {t('analytics.showAllDeviations', {
                                        count: deviations.length,
                                    })}
                                </Button>
                            )}
                    </div>
                )}
            </div>
        </div>
    );
}

function cohortCaption(
    { format, t }: TextContext<'tradeChecklist'>,
    { avgR, count }: Cohort,
): string {
    return avgR === null
        ? t('analytics.cohortCaptionWithoutR', { count })
        : t('analytics.cohortCaption', { averageR: format.r(avgR), count });
}

function cohortWinRate(
    { format, t }: TextContext<'tradeChecklist'>,
    { winRate }: Cohort,
): string {
    return t('analytics.winRateValue', { winRate: format.percent(winRate) });
}
