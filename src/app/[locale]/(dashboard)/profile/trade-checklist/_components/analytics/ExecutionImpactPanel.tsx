'use client';

import { ListChecks } from 'lucide-react';
import { useMemo } from 'react';

import { executionDeviationLabel } from '~/app/[locale]/(dashboard)/profile/trade-checklist/_components/AssessmentBadges';
import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    deviationFrequency,
    executionImpactByGrade,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

const PENDING_DEVIATIONS = 3;

const DEVIATIONS_CLASS = cn(
    'app-trade-checklist__deviations-list',
    'divide-y divide-border/40 rounded-md border border-border/40',
);

const DEVIATION_CLASS =
    'flex items-center justify-between gap-3 px-3 py-2 text-sm';

export function ExecutionImpactPanel({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const impact = useMemo(
        () => executionImpactByGrade(assessments)[0],
        [assessments],
    );
    const freq = useMemo(() => deviationFrequency(assessments), [assessments]);

    const hasComparison =
        impact && impact.followed.count >= 3 && impact.deviated.count >= 3;

    return (
        <div
            className={cn(
                'app-trade-checklist__execution-impact-panel',
                'flex flex-col gap-4',
            )}
        >
            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('analytics.followedVersusDeviated')}
                </PanelSubheading>
                {isPending ? (
                    <StatStrip
                        items={[
                            {
                                caption: '',
                                id: 'followed-plan',
                                label: t('analytics.followedPlan'),
                                value: '',
                            },
                            {
                                caption: '',
                                id: 'deviated',
                                label: t('analytics.deviated'),
                                value: '',
                            },
                        ]}
                    />
                ) : hasComparison ? (
                    <StatStrip
                        items={[
                            {
                                caption: cohortCaption(
                                    { format, t },
                                    impact.followed,
                                ),
                                id: 'followed-plan',
                                label: t('analytics.followedPlan'),
                                value: format.percent(
                                    impact.followed.winRate,
                                    0,
                                ),
                            },
                            {
                                caption: cohortCaption(
                                    { format, t },
                                    impact.deviated,
                                ),
                                id: 'deviated',
                                label: t('analytics.deviated'),
                                value: format.percent(
                                    impact.deviated.winRate,
                                    0,
                                ),
                            },
                        ]}
                    />
                ) : (
                    <StatusRow
                        detail={t('analytics.cohortsMissingDetail')}
                        title={t('analytics.cohortsMissing')}
                        tone={StatusTone.Neutral}
                    />
                )}
            </div>

            <div className="flex flex-col gap-2">
                <PanelSubheading>
                    {t('analytics.deviationsTitle')}
                </PanelSubheading>
                {isPending ? (
                    <PendingDeviations />
                ) : freq.length === 0 ? (
                    <EmptyState
                        description={t('analytics.deviationsEmptyDescription')}
                        icon={ListChecks}
                        size={EmptyStateSize.Compact}
                        title={t('analytics.deviationsEmptyTitle')}
                    />
                ) : (
                    <ul className={DEVIATIONS_CLASS}>
                        {freq.map((d) => (
                            <li className={DEVIATION_CLASS} key={d.deviation}>
                                <span>
                                    {executionDeviationLabel(t, d.deviation)}
                                </span>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {t('analytics.deviationDetail', {
                                        count: d.count,
                                        winRate: format.percent(d.winRate, 0),
                                    })}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}

function cohortCaption(
    { format, t }: TextContext<'tradeChecklist'>,
    {
        avgR,
        count,
    }: {
        readonly avgR: number;
        readonly count: number;
    },
): string {
    return t('analytics.cohortCaption', { averageR: format.r(avgR), count });
}

function PendingDeviations() {
    return (
        <ul className={DEVIATIONS_CLASS}>
            {Array.from({ length: PENDING_DEVIATIONS }, (_, index) => (
                <li className={DEVIATION_CLASS} key={index}>
                    <span>
                        <SkeletonText className="w-32" />
                    </span>
                    <span className="text-xs">
                        <SkeletonText className="w-20" />
                    </span>
                </li>
            ))}
        </ul>
    );
}
