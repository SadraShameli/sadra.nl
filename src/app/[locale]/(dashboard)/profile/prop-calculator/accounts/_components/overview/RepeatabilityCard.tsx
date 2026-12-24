import { CalendarRange } from 'lucide-react';
import { memo } from 'react';

import {
    hasFigure,
    PENDING_FIGURE,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/figureValues';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';

import { type RepeatabilityCardModel } from './overviewModel';
import { OverviewEmptyPanel, OverviewPanel } from './OverviewPanel';
import { OverviewSectionId } from './overviewSections';

type RepeatabilityStatsRow = NonNullable<RepeatabilityCardModel['overall']>;

export const RepeatabilityCard = memo(function RepeatabilityCard({
    model,
}: {
    readonly model: RepeatabilityCardModel;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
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
            <div className="grid gap-6 md:grid-cols-2">
                <RepeatabilityGroup
                    label={t('repeatability.overall')}
                    stats={model.overall}
                />
                <RepeatabilityGroup
                    label={t('repeatability.perSlot')}
                    stats={model.perSlot}
                />
            </div>
        </OverviewPanel>
    );
});

function RepeatabilityGroup({
    label,
    stats,
}: {
    readonly label: string;
    readonly stats: null | RepeatabilityStatsRow;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    return (
        <div className="flex flex-col gap-2">
            <PanelSubheading>{label}</PanelSubheading>
            {!isPending && stats === null ? (
                <EmptyState
                    icon={CalendarRange}
                    size={EmptyStateSize.Compact}
                    title={t('repeatability.emptyTitle')}
                />
            ) : (
                <StatStrip
                    items={[
                        {
                            id: 'months',
                            label: t('repeatability.months'),
                            value: stats?.count ?? PENDING_FIGURE,
                        },
                        {
                            id: 'mean',
                            label: t('repeatability.mean'),
                            value: stats?.mean ?? PENDING_FIGURE,
                        },
                        {
                            id: 'standard-deviation',
                            label: t('repeatability.deviation'),
                            value: stats?.standardDeviation ?? PENDING_FIGURE,
                        },
                        {
                            id: 'worst',
                            label: t('repeatability.worst'),
                            value: stats?.worst ?? PENDING_FIGURE,
                        },
                        {
                            id: 'best',
                            label: t('repeatability.best'),
                            value: stats?.best ?? PENDING_FIGURE,
                        },
                        {
                            id: 'share-positive',
                            label: t('repeatability.sharePositive'),
                            value: stats?.sharePositive ?? PENDING_FIGURE,
                        },
                        {
                            id: 'share-at-or-above-target',
                            label: t('repeatability.shareTarget'),
                            value:
                                stats?.shareAtOrAboveTarget ??
                                format.notApplicable,
                        },
                    ].filter((item) => isPending || hasFigure(item.value))}
                />
            )}
        </div>
    );
}
