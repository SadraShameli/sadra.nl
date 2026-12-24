'use client';

import { ListChecks } from 'lucide-react';
import { useMemo } from 'react';

import { executionDeviationLabel } from '~/app/[locale]/(dashboard)/trade-checklist/_components/AssessmentBadges';
import { PanelSubheading } from '~/components/PanelSubheading';
import { StatStrip } from '~/components/StatStrip';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { type TextContext } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import {
    deviationFrequency,
    executionImpactByGrade,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

export function ExecutionImpactPanel({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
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
                {hasComparison ? (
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
                {freq.length === 0 ? (
                    <EmptyState
                        description={t('analytics.deviationsEmptyDescription')}
                        icon={ListChecks}
                        size={EmptyStateSize.Compact}
                        title={t('analytics.deviationsEmptyTitle')}
                    />
                ) : (
                    <ul
                        className={cn(
                            'app-trade-checklist__deviations-list',
                            'divide-y divide-border/40 rounded-md border border-border/40',
                        )}
                    >
                        {freq.map((d) => (
                            <li
                                className="flex items-center justify-between gap-3 px-3 py-2 text-sm"
                                key={d.deviation}
                            >
                                <span>
                                    {executionDeviationLabel(t, d.deviation)}
                                </span>
                                <span className="font-mono text-xs text-muted-foreground">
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
