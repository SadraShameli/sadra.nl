'use client';

import { ChartColumn } from 'lucide-react';
import { useMemo } from 'react';

import { ChartSkeleton } from '~/components/ChartSkeleton';
import { useIsPagePending } from '~/components/PendingPage';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { useText } from '~/lib/i18n/useText';
import {
    type AnalyzedAssessment,
    perWindowStats,
} from '~/lib/trading/analytics';
import { windowGroupNames } from '~/lib/trading/windowGroups';

import { OutcomeChart } from './OutcomeChart';
import { OutcomeMeasure } from './OutcomeMeasure';

export function PerWindowChart({
    assessments,
    plans,
}: {
    assessments: AnalyzedAssessment[];
    plans: { id: string; name: string }[];
}) {
    const { t } = useText('tradeChecklist');
    const isPending = useIsPagePending();
    const bars = useMemo(() => {
        const windows = perWindowStats(assessments).filter(
            ({ count }) => count > 0,
        );
        const names = windowGroupNames(windows, plans);
        return windows.map(({ count, key, label, winRate }) => ({
            count,
            name: names.get(key) ?? label,
            value: winRate,
        }));
    }, [assessments, plans]);

    if (isPending) return <ChartSkeleton />;

    return bars.length === 0 ? (
        <ChartEmpty
            description={t('analytics.windowsEmptyDescription')}
            icon={ChartColumn}
            title={t('analytics.windowsEmptyTitle')}
        />
    ) : (
        <OutcomeChart
            bars={bars}
            className="app-trade-checklist__per-window-chart"
            measure={OutcomeMeasure.WinRate}
            nameLabel={t('journal.window')}
        />
    );
}
