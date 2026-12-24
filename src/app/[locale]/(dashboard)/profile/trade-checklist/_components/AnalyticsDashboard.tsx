'use client';

import { ChartColumn, ClipboardCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import type { LightAssessment } from '~/lib/trading/analytics';

import { FilterToolbar } from '~/components/FilterToolbar';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { cn } from '~/lib/utilities';

import { ComponentCorrelationChart } from './analytics/ComponentCorrelationChart';
import { CumulativeRChart } from './analytics/CumulativeRChart';
import { ExecutionImpactPanel } from './analytics/ExecutionImpactPanel';
import { GradeCalibrationChart } from './analytics/GradeCalibrationChart';
import { KpiStrip } from './analytics/KpiStrip';
import { OutcomeDistribution } from './analytics/OutcomeDistribution';
import { PerWindowChart } from './analytics/PerWindowChart';
import { WinRateByGradeChart } from './analytics/WinRateByGradeChart';

interface AnalyticsDashboardProperties {
    assessments: LightAssessment[];
    plans: { id: string; name: string }[];
    unreadableCount: number;
}

const ALL_PLANS = 'all';

export function AnalyticsDashboard({
    assessments,
    plans,
    unreadableCount,
}: AnalyticsDashboardProperties) {
    const t = useTranslations('tradeChecklist');
    const isPending = useIsPagePending();
    const [planFilter, setPlanFilter] = useState<string>(ALL_PLANS);

    const filtered = useMemo(() => {
        return planFilter === ALL_PLANS
            ? assessments
            : assessments.filter((a) => a.planId === planFilter);
    }, [assessments, planFilter]);

    return !isPending && assessments.length === 0 ? (
        <EmptyStatePanel
            action={
                <Button asChild>
                    <Link href={routes.tradeChecklist.index}>
                        <ClipboardCheck data-icon="inline-start" />
                        {t('shared.runChecklist')}
                    </Link>
                </Button>
            }
            description={t('analytics.emptyDescription')}
            icon={ChartColumn}
            title={t('shared.noAssessmentsYet')}
        />
    ) : (
        <div
            className={cn(
                'app-trade-checklist__analytics-dashboard',
                'flex flex-col gap-6',
            )}
        >
            {(isPending || plans.length > 0) && (
                <FilterToolbar label={t('analytics.filters')}>
                    <FilterSelect
                        label={t('shared.plan')}
                        onValueChange={(v) => setPlanFilter(v ?? ALL_PLANS)}
                        options={plans.map((p) => ({
                            label: p.name,
                            value: p.id,
                        }))}
                        placeholder={t('shared.allPlans')}
                        value={
                            planFilter === ALL_PLANS ? undefined : planFilter
                        }
                    />
                </FilterToolbar>
            )}

            <KpiStrip assessments={filtered} />

            <div className="grid gap-6 lg:grid-cols-2">
                <ToolPanel title={t('analytics.cumulativeTitle')}>
                    <CumulativeRChart assessments={filtered} />
                </ToolPanel>

                <ToolPanel title={t('analytics.distributionTitle')}>
                    <OutcomeDistribution assessments={filtered} />
                </ToolPanel>
            </div>

            <ToolPanel title={t('analytics.winRateByGradeTitle')}>
                <WinRateByGradeChart assessments={filtered} />
            </ToolPanel>

            <ToolPanel title={t('analytics.calibrationTitle')}>
                <GradeCalibrationChart assessments={filtered} />
            </ToolPanel>

            {unreadableCount > 0 && (
                <StatusRow
                    detail={t('analytics.unreadableDetail')}
                    title={t('analytics.unreadableTitle', {
                        count: unreadableCount,
                    })}
                    tone={StatusTone.Warn}
                />
            )}

            <ToolPanel title={t('analytics.windowsTitle')}>
                <PerWindowChart assessments={filtered} />
            </ToolPanel>

            <ToolPanel
                info={t('analytics.correlationInfo')}
                title={t('analytics.correlationTitle')}
            >
                <ComponentCorrelationChart assessments={filtered} />
            </ToolPanel>

            <ToolPanel title={t('analytics.executionTitle')}>
                <ExecutionImpactPanel assessments={filtered} />
            </ToolPanel>
        </div>
    );
}

export function PendingAnalytics() {
    return (
        <PendingPage>
            <AnalyticsDashboard
                assessments={[]}
                plans={[]}
                unreadableCount={0}
            />
        </PendingPage>
    );
}
