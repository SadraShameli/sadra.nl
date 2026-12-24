'use client';

import { ChartBar } from 'lucide-react';
import { useMemo } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { EmptyState } from '~/components/ui/empty-state';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import {
    type LightAssessment,
    outcomeDistribution,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

const FULL_PERCENT = 100;

const PENDING_OUTCOMES = 4;

const LIST_CLASS = cn(
    'app-trade-checklist__outcome-distribution',
    'm-0 flex list-none flex-col gap-4 p-0',
);

export function OutcomeDistribution({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const data = useMemo(
        () => outcomeDistribution(assessments).filter((d) => d.count > 0),
        [assessments],
    );

    if (isPending) return <PendingOutcomes />;

    return data.length === 0 ? (
        <EmptyState
            description={t('analytics.distributionEmptyDescription')}
            icon={ChartBar}
            title={t('analytics.noOutcomesYet')}
        />
    ) : (
        <ul className={LIST_CLASS}>
            {data.map((d) => {
                const label = t(`labels.outcomes.${d.outcome}`);
                const share = format.percent(d.share, 0);
                return (
                    <li className="flex flex-col gap-1.5" key={d.outcome}>
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="text-ink">{label}</span>
                            <span className="font-mono text-ink tabular-nums">
                                {d.count} · {share}
                            </span>
                        </div>
                        <Progress
                            aria-label={`${label}: ${share}`}
                            className="h-1.5"
                            value={d.share * FULL_PERCENT}
                        />
                    </li>
                );
            })}
        </ul>
    );
}

function PendingOutcomes() {
    return (
        <ul className={LIST_CLASS}>
            {Array.from({ length: PENDING_OUTCOMES }, (_, index) => (
                <li className="flex flex-col gap-1.5" key={index}>
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span>
                            <SkeletonText className="w-16" />
                        </span>
                        <span>
                            <SkeletonText className="w-14" />
                        </span>
                    </div>
                    <Progress aria-hidden className="h-1.5" value={0} />
                </li>
            ))}
        </ul>
    );
}
