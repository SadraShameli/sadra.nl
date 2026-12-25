'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';

import type { WeightCategory } from '~/lib/trading/types';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useText } from '~/lib/i18n/useText';
import {
    componentScoreCorrelation,
    type LightAssessment,
} from '~/lib/trading/analytics';
import { weightCategories } from '~/lib/trading/defaults';

import { OutcomeBarChart, OutcomeMeasure } from './OutcomeBarChart';

const BUCKET_PERCENT = 20;

export function ComponentCorrelationChart({
    assessments,
    category,
}: {
    readonly assessments: LightAssessment[];
    readonly category: WeightCategory;
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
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

    if (isPending) return <ChartSkeleton />;

    return bars.every(({ count }) => count === 0) ? (
        <ChartEmpty
            description={t('analytics.correlationEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.correlationEmptyTitle')}
        />
    ) : (
        <OutcomeBarChart
            bars={bars}
            className="app-trade-checklist__correlation-chart"
            measure={OutcomeMeasure.AverageR}
            nameLabel={t('analytics.shareOfPoints')}
        />
    );
}

export function ComponentSelect({
    onChange,
    value,
}: {
    readonly onChange: (category: WeightCategory) => void;
    readonly value: WeightCategory;
}) {
    const { t } = useText('tradeChecklist');
    const categories = weightCategories({ t });
    return (
        <ToolbarSelect
            className="max-w-full"
            label={t('analytics.component')}
            onValueChange={(key) => {
                const next = categories.find(
                    (category) => category.key === key,
                );
                if (next) onChange(next.key);
            }}
            options={categories.map(({ key, label }) => ({
                label,
                value: key,
            }))}
            value={value}
        />
    );
}
