'use client';

import { useQuery } from '@tanstack/react-query';
import { subDays, subMonths } from 'date-fns';
import { TrendingUp, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
    PR_DATE_COLUMN,
    prTableColumns,
} from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/prTableColumns';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import { ToolPanel } from '~/components/ToolPanel';
import { ChartEmpty } from '~/components/ui/chart/chart-empty';
import { unitTicks } from '~/components/ui/chart/tick-text';
import { dayTime } from '~/components/ui/chart/time-axis';
import { DataTable } from '~/components/ui/data-table';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { FilterDateRange } from '~/components/ui/filter-date-range';
import { FilterSelect } from '~/components/ui/filter-select';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import { useIsClient } from '~/components/useIsClient';
import { useToday } from '~/components/useToday';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { WeightUnit } from '~/lib/lifting/format';
import { bestE1rmByLocalDay } from '~/lib/lifting/localDayTrends';
import { calendarWeekStart } from '~/lib/lifting/localWeek';
import {
    PR_FILTER_DEFAULTS,
    PR_KIND_ALL,
    PrFilters,
} from '~/lib/lifting/pr-filters';
import { PR_KIND_VALUES } from '~/lib/lifting/types';
import { useTRPC } from '~/trpc/react';

import { TrendChart } from './TrendChart';

interface ExerciseProgressProperties {
    readonly initialTrend: { exerciseId: string; from: Date; to: Date };
}

const E1RM_RANGE_VALUES = ['30', '90', '365', 'all'] as const;

type E1rmRange = (typeof E1RM_RANGE_VALUES)[number];

const E1RM_RANGE_LABELS: Readonly<
    Record<E1rmRange, MessageKey<'lifting.labels.ranges'>>
> = { 30: 'days30', 90: 'days90', 365: 'days365', all: 'all' };

const PENDING_RECORDS = 4;

export function ExerciseProgress({ initialTrend }: ExerciseProgressProperties) {
    const { exerciseId } = initialTrend;
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const prs = useQuery(
        api.lifting.analytics.prTimeline.queryOptions({ id: exerciseId }),
    );
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';

    const today = useToday();
    const [criteria, setCriteria] = useState(PR_FILTER_DEFAULTS);
    const { dateRange, kind } = criteria;
    const records = useMemo(
        () => PrFilters.matching(prs.data ?? [], criteria),
        [criteria, prs.data],
    );

    const columns = useMemo(
        () => prTableColumns({ format, t }, unitWeight),
        [format, t, unitWeight],
    );

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <E1rmTrendChart
                initialTrend={initialTrend}
                unitWeight={unitWeight}
            />

            <ToolPanel title={t('exercises.personalRecords')}>
                <LoadedContent noun={t('nouns.personalRecords')} query={prs}>
                    {prs.data?.length === 0 ? (
                        <EmptyState
                            description={t('exercises.prsEmptyDescription')}
                            icon={Trophy}
                            title={t('shared.noPrsYet')}
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={records}
                            emptyState={
                                <NoMatchesState
                                    icon={Trophy}
                                    noun={t('shared.prs')}
                                />
                            }
                            filterPlaceholder={t('shared.searchPrs')}
                            hasExternalFilters={PrFilters.isActive(criteria)}
                            headerActions={
                                <div className="flex flex-wrap items-center gap-2">
                                    <FilterSelect
                                        label={t('shared.prKind')}
                                        onValueChange={(value) =>
                                            setCriteria({
                                                ...criteria,
                                                kind: PrFilters.kindFor(value),
                                            })
                                        }
                                        options={PR_KIND_VALUES.map(
                                            (value) => ({
                                                label: t(
                                                    `labels.prKinds.${value}`,
                                                ),
                                                value,
                                            }),
                                        )}
                                        placeholder={t('shared.allKinds')}
                                        value={
                                            kind === PR_KIND_ALL
                                                ? undefined
                                                : kind
                                        }
                                    />
                                    <FilterDateRange
                                        align="end"
                                        label={t('shared.anyTime')}
                                        maxDate={today}
                                        onChange={(range) =>
                                            setCriteria({
                                                ...criteria,
                                                dateRange: range,
                                            })
                                        }
                                        placeholder={t('shared.anyTime')}
                                        value={
                                            dateRange && {
                                                from: dateRange.from,
                                                to: dateRange.to,
                                            }
                                        }
                                        weekStartsOn={calendarWeekStart(
                                            settings.data?.weekStart,
                                        )}
                                    />
                                </div>
                            }
                            initialSorting={[
                                { desc: true, id: PR_DATE_COLUMN },
                            ]}
                            isLoading={prs.isPending}
                            onResetFilters={() =>
                                setCriteria(PR_FILTER_DEFAULTS)
                            }
                            rowId={(r) => r.id}
                            skeletonRows={PENDING_RECORDS}
                            totalRows={prs.data?.length}
                        />
                    )}
                </LoadedContent>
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

    const isClient = useIsClient();
    const trend = useQuery(
        api.lifting.analytics.e1rmTrend.queryOptions(queryRange),
    );

    const chartData = useMemo(
        () =>
            bestE1rmByLocalDay(trend.data ?? []).map((d) => ({
                at: dayTime(d.date),
                value:
                    Math.round(WeightUnit.toDisplay(d.e1rm, unitWeight) * 10) /
                    10,
            })),
        [trend.data, unitWeight],
    );

    return (
        <ToolPanel
            actions={
                <ToolbarSelect
                    label={t('exercises.trendPeriod')}
                    onValueChange={(v) => {
                        const next = E1RM_RANGE_VALUES.find((r) => r === v);
                        if (next) setRange(next);
                    }}
                    options={E1RM_RANGE_VALUES.map((r) => ({
                        label: t(`labels.ranges.${E1RM_RANGE_LABELS[r]}`),
                        value: r,
                    }))}
                    value={range}
                />
            }
            title={t('exercises.trendTitle')}
        >
            <LoadedContent noun={t('nouns.oneRepMaxTrend')} query={trend}>
                {!isClient || trend.isPending ? (
                    <ChartSkeleton />
                ) : chartData.length === 0 ? (
                    <ChartEmpty
                        description={t('exercises.trendEmptyDescription')}
                        icon={TrendingUp}
                        title={t('shared.noDataYet')}
                    />
                ) : (
                    <TrendChart
                        label={t('exercises.estimatedOneRepMax')}
                        points={chartData}
                        tickTextOf={(scale) =>
                            unitTicks(format, scale, unitWeight)
                        }
                        valueText={(value) =>
                            `${format.number(value, 1)} ${unitWeight}`
                        }
                    />
                )}
            </LoadedContent>
        </ToolPanel>
    );
}
