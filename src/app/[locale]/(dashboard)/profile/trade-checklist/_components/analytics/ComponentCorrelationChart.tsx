'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo, useState } from 'react';

import type { WeightCategory } from '~/lib/trading/types';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { FilterToolbar } from '~/components/FilterToolbar';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useText } from '~/lib/i18n/useText';
import {
    componentScoreCorrelation,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { weightCategories } from '~/lib/trading/defaults';
import { cn } from '~/lib/utilities';

import { OutcomeBarChart, OutcomeMeasure } from './OutcomeBarChart';

const BUCKET_PERCENT = 20;

export function ComponentCorrelationChart({
    assessments,
}: {
    assessments: LightAssessment[];
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const [category, setCategory] = useState<WeightCategory>('entry');

    const categories = weightCategories({ t });

    const bars = useMemo(
        () =>
            componentScoreCorrelation(assessments, category).map(
                ({ avgR, count, pctOfMax }) => ({
                    count,
                    name: `${String(pctOfMax - BUCKET_PERCENT)}–${String(pctOfMax)}%`,
                    value: avgR,
                }),
            ),
        [assessments, category],
    );

    return (
        <div
            className={cn(
                'app-trade-checklist__correlation-chart',
                'flex flex-col gap-3',
            )}
        >
            <FilterToolbar label={t('analytics.correlationFilter')}>
                <ToolbarSelect
                    label={t('analytics.component')}
                    onValueChange={(v) => {
                        const next = categories.find((c) => c.key === v);
                        if (next) setCategory(next.key);
                    }}
                    options={categories.map((c) => ({
                        label: c.label,
                        value: c.key,
                    }))}
                    value={category}
                />
            </FilterToolbar>

            {isPending ? (
                <ChartSkeleton />
            ) : bars.every(({ count }) => count === 0) ? (
                <ChartEmpty
                    description={t('analytics.correlationEmptyDescription')}
                    icon={ChartColumn}
                    title={t('analytics.correlationEmptyTitle')}
                />
            ) : (
                <OutcomeBarChart
                    bars={bars}
                    measure={OutcomeMeasure.AverageR}
                    xAxisLabel={t('analytics.shareOfPoints')}
                />
            )}
        </div>
    );
}
