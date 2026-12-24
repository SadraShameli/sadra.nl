import { Ban } from 'lucide-react';

import type { AssessmentResult, ComponentScore } from '~/lib/schemas/trading';

import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Progress } from '~/components/ui/progress';
import { useText } from '~/lib/i18n/useText';
import { WEIGHT_CATEGORY_VALUES } from '~/lib/trading/types';

const FULL_PERCENT = 100;

export function ComponentScoreMeter({
    label,
    score,
}: {
    readonly label: string;
    readonly score: ComponentScore;
}) {
    const { format, t } = useText('tradeChecklist');
    const isScored = isComponentScored(score);
    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                    {label}
                </span>
                {isScored ? (
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {format.decimal(score.earned, 1, 1)} /{' '}
                        {format.decimal(score.max, 0)}
                    </span>
                ) : (
                    <span className="text-xs text-ink-muted">
                        {t('report.notWeighted')}
                    </span>
                )}
            </div>
            {isScored && (
                <Progress
                    className="h-1.5"
                    value={Math.min(
                        FULL_PERCENT,
                        (score.earned / score.max) * FULL_PERCENT,
                    )}
                />
            )}
        </div>
    );
}

export function ComponentScoresNotScored() {
    const { t } = useText('tradeChecklist');
    return (
        <EmptyState
            description={t('report.notScoredDescription')}
            icon={Ban}
            size={EmptyStateSize.Compact}
            title={t('report.notScored')}
        />
    );
}

export function hasScoredComponents(
    scores: Partial<AssessmentResult['componentScores']>,
): boolean {
    return WEIGHT_CATEGORY_VALUES.some((category) =>
        isComponentScored(scores[category]),
    );
}

function isComponentScored(score: ComponentScore | undefined): boolean {
    return score !== undefined && score.max > 0;
}
