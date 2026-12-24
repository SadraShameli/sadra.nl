'use client';

import { useQuery } from '@tanstack/react-query';
import { subDays, subMonths } from 'date-fns';
import { TrendingUp, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';

import { PrFiltersToolbar } from '~/app/[locale]/(app)/lifting/_components/shared/PrFiltersToolbar';
import { prTableColumns } from '~/app/[locale]/(app)/lifting/_components/shared/prTableColumns';
import { usePrFilters } from '~/app/[locale]/(app)/lifting/_components/shared/usePrFilters';
import { FilterToolbar } from '~/components/FilterToolbar';
import { ToolPanel } from '~/components/ToolPanel';
import { DataTable } from '~/components/ui/data-table';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { Skeleton } from '~/components/ui/skeleton';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { PrFilters } from '~/lib/lifting/pr-filters';
import { useTRPC } from '~/trpc/react';

import { TrendChart } from './TrendChart';

interface ExerciseProgressProperties {
    readonly initialTrend: { exerciseId: string; from: Date; to: Date };
}

const E1RM_RANGE_VALUES = ['30', '90', '365', 'all'] as const;

export function ExerciseProgress({ initialTrend }: ExerciseProgressProperties) {
    const { exerciseId } = initialTrend;
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const prs = useQuery(
        api.lifting.analytics.prTimeline.queryOptions({ id: exerciseId }),
    );
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';

    const prFilters = usePrFilters(prs.data);

    const columns = useMemo(
        () => prTableColumns({ format, t }, unitWeight),
        [format, t, unitWeight],
    );

    return (
        <div className="flex flex-col gap-8">
            <E1rmTrendChart
                initialTrend={initialTrend}
                unitWeight={unitWeight}
            />

            <ToolPanel title={t('exercises.personalRecords')}>
                {prs.data?.length === 0 ? (
                    <EmptyState
                        description={t('exercises.prsEmptyDescription')}
                        icon={Trophy}
                        title={t('shared.noPrsYet')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={prFilters.filteredRows}
                        emptyState={
                            <NoMatchesState
                                icon={Trophy}
                                noun={t('shared.prs')}
                            />
                        }
                        filterPlaceholder={t('shared.searchPrs')}
                        hasExternalFilters={prFilters.isActive}
                        headerActions={<PrFiltersToolbar filters={prFilters} />}
                        isLoading={prs.isLoading}
                        onResetFilters={prFilters.reset}
                        pageSize={null}
                        rowId={(r) => r.id}
                        showFilter
                        skeletonRows={4}
                    />
                )}
            </ToolPanel>
        </div>
    );
}

function E1rmTrendChart({
    initialTrend,
    unitWeight,
}: ExerciseProgressProperties & {
    unitWeight: 'kg' | 'lb';
}) {
    const { format, t } = useText('lifting');
    const api = useTRPC();
    type E1rmRange = (typeof E1RM_RANGE_VALUES)[number];
    const [range, setRange] = useState<E1rmRange>('90');

    const queryRange = useMemo(() => {
        if (range === '90') return initialTrend;
        const { exerciseId } = initialTrend;
        if (range === 'all') return { exerciseId };
        const to = new Date();
        return {
            exerciseId,
            from: range === '30' ? subDays(to, 30) : subMonths(to, 12),
            to,
        };
    }, [initialTrend, range]);

    const trend = useQuery(
        api.lifting.analytics.e1rmTrend.queryOptions(queryRange),
    );

    const chartData = useMemo(
        () =>
            (trend.data ?? []).map((d) => ({
                date: format.date(d.date),
                e1rm:
                    Math.round(WeightUnit.toDisplay(d.e1rm, unitWeight) * 10) /
                    10,
            })),
        [format, trend.data, unitWeight],
    );

    return (
        <ToolPanel title={t('exercises.trendTitle')}>
            <FilterToolbar label={t('shared.trendFilters')}>
                <ToolbarSelect
                    label={t('exercises.trendPeriod')}
                    onValueChange={(v) => {
                        const next = E1RM_RANGE_VALUES.find((r) => r === v);
                        if (next) setRange(next);
                    }}
                    options={E1RM_RANGE_VALUES.map((r) => ({
                        label: t(`labels.ranges.${PrFilters.preset(r).label}`),
                        value: r,
                    }))}
                    value={range}
                />
            </FilterToolbar>
            {trend.isLoading ? (
                <Skeleton className="h-48 w-full rounded-md" />
            ) : chartData.length === 0 ? (
                <EmptyState
                    description={t('exercises.trendEmptyDescription')}
                    icon={TrendingUp}
                    title={t('shared.noDataYet')}
                />
            ) : (
                <div className="h-48">
                    <TrendChart
                        area={{ dataKey: 'e1rm' }}
                        config={{
                            e1rm: {
                                color: 'var(--chart-1)',
                                label: t('exercises.estimatedOneRepMax'),
                            },
                        }}
                        data={chartData}
                        tooltip={{ labelKey: 'date', nameKey: 'e1rm' }}
                        xAxis={{ dataKey: 'date' }}
                        yAxis={{
                            tickFormatter: (v: number) =>
                                `${format.decimal(v)} ${unitWeight}`,
                        }}
                    />
                </div>
            )}
        </ToolPanel>
    );
}
