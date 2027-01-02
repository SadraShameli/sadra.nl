'use client';

import { ListChecks, NotebookPen } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { DashboardActions } from '~/components/dashboard';
import { PendingPage, useIsPagePending } from '~/components/PendingPage';
import { StatusRow, StatusTone } from '~/components/StatusRow';
import { Thing, THING_ICON } from '~/components/thingIcons';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { Link } from '~/lib/i18n/navigation';
import { routes } from '~/lib/site/routes';
import { type AnalyzedAssessment, hasOutcome } from '~/lib/trading/analytics';
import type { WeightCategory } from '~/lib/trading/types';
import { cn } from '~/lib/utilities';

import {
    ComponentCorrelationChart,
    ComponentSelect,
} from './analytics/ComponentCorrelationChart';
import { CumulativeRChart } from './analytics/CumulativeRChart';
import { ExecutionImpactPanel } from './analytics/ExecutionImpactPanel';
import { GradeCalibrationChart } from './analytics/GradeCalibrationChart';
import { KpiStrip } from './analytics/KpiStrip';
import { OutcomeDistribution } from './analytics/OutcomeDistribution';
import { PerWindowChart } from './analytics/PerWindowChart';
import { WinRateByGradeChart } from './analytics/WinRateByGradeChart';

interface AnalyticsDashboardProperties {
    assessments: AnalyzedAssessment[];
    plans: { id: string; name: string }[];
    unreadableCount: number;
}

export function AnalyticsDashboard({
    assessments,
    plans,
    unreadableCount,
}: AnalyticsDashboardProperties) {
    const t = useTranslations('tradeChecklist');
    const isPending = useIsPagePending();
    const [planId, setPlanId] = useState<string>();
    const [category, setCategory] = useState<WeightCategory>('entry');

    const filtered = useMemo(
        () =>
            planId === undefined
                ? assessments
                : assessments.filter((a) => a.planId === planId),
        [assessments, planId],
    );

    return (
        <div
            className={cn(
                'app-trade-checklist__analytics-dashboard',
                'flex flex-col gap-6',
            )}
        >
            {plans.length > 1 && assessments.length > 0 && (
                <DashboardActions>
                    <FilterSelect
                        label={t('shared.plan')}
                        onValueChange={setPlanId}
                        options={plans.map(({ id, name }) => ({
                            label: name,
                            value: id,
                        }))}
                        placeholder={t('shared.allPlans')}
                        value={planId}
                    />
                </DashboardActions>
            )}

            {isPending || filtered.some((row) => hasOutcome(row)) ? (
                <>
                    <KpiStrip assessments={filtered} />

                    <div className="grid gap-6 lg:grid-cols-2">
                        <ToolPanel title={t('analytics.cumulativeTitle')}>
                            <CumulativeRChart assessments={filtered} />
                        </ToolPanel>
                        <ToolPanel
                            contentClassName="flex-1"
                            title={t('analytics.distributionTitle')}
                        >
                            <OutcomeDistribution assessments={filtered} />
                        </ToolPanel>
                    </div>

                    <ToolPanel title={t('analytics.executionTitle')}>
                        <ExecutionImpactPanel assessments={filtered} />
                    </ToolPanel>

                    <div className="grid gap-6 lg:grid-cols-2">
                        <ToolPanel title={t('analytics.winRateByGradeTitle')}>
                            <WinRateByGradeChart assessments={filtered} />
                        </ToolPanel>
                        <ToolPanel title={t('analytics.calibrationTitle')}>
                            <GradeCalibrationChart assessments={filtered} />
                        </ToolPanel>
                        <ToolPanel
                            contentClassName="flex-1 justify-end"
                            title={t('analytics.windowsTitle')}
                        >
                            <PerWindowChart
                                assessments={filtered}
                                plans={plans}
                            />
                        </ToolPanel>
                        <ToolPanel
                            actions={
                                <ComponentSelect
                                    onChange={setCategory}
                                    value={category}
                                />
                            }
                            info={t('analytics.correlationInfo')}
                            title={t('analytics.correlationTitle')}
                        >
                            <ComponentCorrelationChart
                                assessments={filtered}
                                category={category}
                            />
                        </ToolPanel>
                    </div>

                    {unreadableCount > 0 && (
                        <StatusRow
                            detail={t('analytics.unreadableDetail')}
                            title={t('analytics.unreadableTitle', {
                                count: unreadableCount,
                            })}
                            tone={StatusTone.Warn}
                        />
                    )}
                </>
            ) : filtered.length === 0 ? (
                <EmptyStatePanel
                    action={
                        <Button asChild>
                            <Link href={routes.tradeChecklist.index}>
                                <ListChecks data-icon="inline-start" />
                                {t('shared.runChecklist')}
                            </Link>
                        </Button>
                    }
                    description={t('analytics.emptyDescription')}
                    icon={THING_ICON[Thing.Trade]}
                    title={t(
                        planId === undefined
                            ? 'shared.noAssessmentsYet'
                            : 'analytics.noAssessmentsWithPlan',
                    )}
                />
            ) : (
                <EmptyStatePanel
                    action={
                        <Button asChild>
                            <Link href={routes.tradeChecklist.journal}>
                                <NotebookPen data-icon="inline-start" />
                                {t('analytics.openJournal')}
                            </Link>
                        </Button>
                    }
                    description={t('analytics.noOutcomesDescription')}
                    icon={THING_ICON[Thing.Trade]}
                    title={t(
                        planId === undefined
                            ? 'analytics.noOutcomesYet'
                            : 'analytics.noOutcomesWithPlan',
                    )}
                />
            )}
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
