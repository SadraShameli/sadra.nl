'use client';

import { useMemo } from 'react';

import { useIsPagePending } from '~/components/PendingPage';
import { Progress } from '~/components/ui/progress';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import {
    type LightAssessment,
    outcomeDistribution,
} from '~/lib/trading/analytics';
import { cn } from '~/lib/utilities';

const FULL_PERCENT = 100;

export function OutcomeDistribution({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { format, t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const outcomes = useMemo(
        () => outcomeDistribution(assessments),
        [assessments],
    );

    return (
        <ul
            className={cn(
                'app-trade-checklist__outcome-distribution',
                'm-0 flex flex-1 list-none flex-col justify-between gap-4 p-0',
            )}
        >
            {outcomes.map(({ count, outcome, share }) => {
                const label = t(`labels.outcomes.${outcome}`);
                const shareText = share === null ? null : format.percent(share);
                return (
                    <li className="flex flex-col gap-1.5" key={outcome}>
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="text-ink">{label}</span>
                            <span className="text-ink tabular-nums">
                                {isPending ? (
                                    <SkeletonText className="w-14" />
                                ) : shareText === null ? (
                                    format.count(count)
                                ) : (
                                    `${format.count(count)} · ${shareText}`
                                )}
                            </span>
                        </div>
                        {share !== null && (
                            <Progress
                                aria-hidden={isPending || undefined}
                                aria-label={`${label}: ${String(shareText)}`}
                                value={isPending ? 0 : share * FULL_PERCENT}
                            />
                        )}
                    </li>
                );
            })}
        </ul>
    );
}
