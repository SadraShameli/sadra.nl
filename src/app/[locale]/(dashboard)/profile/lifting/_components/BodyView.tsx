'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { subDays } from 'date-fns';
import { Ruler } from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { DATE_AFTER_NUMBER_CLASS } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/tableSpacing';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { deleteRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { unitTicks } from '~/components/ui/chart/tick-text';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableDateRange } from '~/components/ui/data-table-date-range';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { EmptyStatePanel, NoMatchesState } from '~/components/ui/empty-state';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import {
    useDisplayDate,
    useDisplayDateTime,
} from '~/components/useDisplayDateTime';
import { useToday } from '~/components/useToday';
import { useText } from '~/lib/i18n/useText';
import { MeasurementUnitConversion } from '~/lib/lifting/format';
import { calendarWeekStart } from '~/lib/lifting/localWeek';
import {
    MEASUREMENT_KIND_VALUES,
    type MeasurementKind,
    type UnitLength,
    type UnitWeight,
    type WeekStart,
} from '~/lib/lifting/types';
import { useTRPC } from '~/trpc/react';

import {
    measurementKindName,
    measurementLabel,
    type MeasurementRow,
    measurementUnitFor,
    measurementValue,
} from './measurementText';
import { TrendChart } from './TrendChart';

const CHANGE_DAYS = 30;
const EXPECTED_MEASUREMENTS = 6;

interface WeightChange {
    readonly from: MeasurementRow;
    readonly value: number;
}

export function BodyView() {
    const { t } = useText('lifting');
    const api = useTRPC();
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const measurements = useQuery(
        api.lifting.measurement.list.queryOptions({}),
    );
    const rows = useMemo(() => measurements.data ?? [], [measurements.data]);
    const isLoading = measurements.isPending || settings.isPending;
    const isUnavailable =
        measurements.isError && measurements.data === undefined;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <LoadNotice noun={t('body.noun')} query={measurements} />
            {isUnavailable ? null : measurements.data?.length === 0 ? (
                <EmptyStatePanel
                    description={t('body.emptyDescription')}
                    icon={Ruler}
                    title={t('body.emptyTitle')}
                />
            ) : (
                <>
                    <BodyFigures
                        isLoading={isLoading}
                        rows={rows}
                        unitWeight={unitWeight}
                    />
                    <MeasurementTrend
                        isLoading={isLoading}
                        rows={rows}
                        unitLength={settings.data?.unitLength ?? 'cm'}
                        unitWeight={unitWeight}
                    />
                    <ToolPanel title={t('body.measurements')}>
                        <MeasurementsTable
                            isLoading={isLoading}
                            rows={rows}
                            weekStart={settings.data?.weekStart}
                        />
                    </ToolPanel>
                </>
            )}
        </div>
    );
}

function BodyFigures({
    isLoading,
    rows,
    unitWeight,
}: {
    readonly isLoading: boolean;
    readonly rows: readonly MeasurementRow[];
    readonly unitWeight: UnitWeight;
}) {
    const formatDate = useDisplayDate();
    const { format, t } = useText('lifting');
    const change = useMemo(
        () => weightChangeOf(rows, unitWeight),
        [rows, unitWeight],
    );
    const latest = (kind: MeasurementKind, label: string) => {
        const row = rows.find((candidate) => candidate.kind === kind);
        return {
            caption: row ? formatDate(row.takenAt) : '\u{A0}',
            id: kind,
            label,
            value: row ? measurementValue(format, row) : <MissingValue />,
        };
    };
    return (
        <StatStrip
            isLoading={isLoading}
            items={[
                latest('weight', t('body.latestWeight')),
                {
                    caption: change
                        ? t('body.changeFrom', {
                              date: formatDate(change.from.takenAt),
                              weight: measurementValue(format, change.from),
                          })
                        : '\u{A0}',
                    id: 'change',
                    label: t('body.change'),
                    value: change ? (
                        format.withUnit(
                            format.signed(change.value, 1),
                            unitWeight,
                        )
                    ) : (
                        <MissingValue reason={t('body.changeMissing')} />
                    ),
                },
                latest('bodyfat', t('body.latestBodyfat')),
                latest('waist', t('body.latestWaist')),
            ]}
        />
    );
}

function MeasurementsTable({
    isLoading,
    rows,
    weekStart,
}: {
    readonly isLoading: boolean;
    readonly rows: MeasurementRow[];
    readonly weekStart: undefined | WeekStart;
}) {
    const formatDateTime = useDisplayDateTime();
    const { format, t } = useText('lifting');
    const today = useToday();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const remove = useMutation(
        api.lifting.measurement.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () =>
                queryClient.invalidateQueries(api.lifting.pathFilter()),
        }),
    );
    const columns = useMemo<DataTableColumn<MeasurementRow>[]>(
        () => [
            {
                ...labelColumn(format, (row: MeasurementRow) =>
                    measurementKindName(t, row.kind),
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.kind'),
                id: 'kind',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: ({ valueNumeric }) => valueNumeric,
                cell: ({ row }) => (
                    <span className="font-semibold">
                        {measurementValue(format, row.original)}
                    </span>
                ),
                header: t('body.value'),
                id: 'value',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Number,
                },
            },
            {
                accessorFn: ({ takenAt }) => new Date(takenAt).getTime(),
                cell: ({ row }) => formatDateTime(row.original.takenAt),
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('body.logged'),
                id: 'takenAt',
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            {
                accessorFn: ({ notes }) => notes ?? undefined,
                cell: ({ row }) => row.original.notes ?? <MissingValue />,
                header: t('body.notes'),
                id: 'notes',
                meta: { cardPriority: DataTableCardPriority.Main },
            },
            rowActionsColumn<MeasurementRow>({
                actionsOf: (measurement) => [
                    deleteRowAction({
                        description: t('body.deleteDescription'),
                        onDelete: () => remove.mutate({ id: measurement.id }),
                        title: t('body.deleteTitle', {
                            date: format.date(measurement.takenAt),
                            measurement: measurementLabel(
                                { format, t },
                                measurement,
                            ),
                        }),
                    }),
                ],
                isPendingOf: ({ id }) =>
                    remove.isPending && remove.variables.id === id,
                labelOf: (measurement) =>
                    measurementLabel({ format, t }, measurement),
            }),
        ],
        [format, formatDateTime, remove, t],
    );
    return (
        <DataTable<MeasurementRow>
            columns={columns}
            data={rows}
            emptyState={<NoMatchesState icon={Ruler} noun={t('body.noun')} />}
            filterPlaceholder={t('body.search')}
            headerActions={(table) => (
                <>
                    <DataTableFacetSelect
                        column={table.getColumn('kind')}
                        label={t('shared.kind')}
                        placeholder={t('shared.allKinds')}
                    />
                    <DataTableDateRange
                        column={table.getColumn('takenAt')}
                        label={t('shared.anyTime')}
                        maxDate={today}
                        placeholder={t('shared.anyTime')}
                        weekStartsOn={calendarWeekStart(weekStart)}
                    />
                </>
            )}
            initialSorting={[{ desc: true, id: 'takenAt' }]}
            isLoading={isLoading}
            rowId={({ id }) => id}
            skeletonRows={EXPECTED_MEASUREMENTS}
            tableClassName={DATE_AFTER_NUMBER_CLASS}
        />
    );
}

function MeasurementTrend({
    isLoading,
    rows,
    unitLength,
    unitWeight,
}: {
    readonly isLoading: boolean;
    readonly rows: readonly MeasurementRow[];
    readonly unitLength: UnitLength;
    readonly unitWeight: UnitWeight;
}) {
    const { format, t } = useText('lifting');
    const [chosenKind, setChosenKind] = useState<MeasurementKind>();
    const kinds = useMemo(() => {
        const measured = new Set(rows.map(({ kind }) => kind));
        return MEASUREMENT_KIND_VALUES.filter((kind) => measured.has(kind));
    }, [rows]);
    const kind =
        kinds.find((candidate) => candidate === chosenKind) ??
        kinds[0] ??
        'weight';
    const unit = measurementUnitFor(kind, { unitLength, unitWeight });
    const points = useMemo(
        () =>
            rows
                .filter(
                    (row) =>
                        row.kind === kind &&
                        MeasurementUnitConversion.canDisplay(row.unit, unit),
                )
                .map((row) => ({
                    at: new Date(row.takenAt).getTime(),
                    value: MeasurementUnitConversion.toDisplay(
                        row.valueNumeric,
                        row.unit,
                        unit,
                    ),
                }))
                .toSorted((first, second) => first.at - second.at),
        [kind, rows, unit],
    );
    return (
        <ToolPanel
            actions={
                <ToolbarSelect
                    disabled={isLoading}
                    label={t('body.trendMeasurement')}
                    onValueChange={(value) =>
                        setChosenKind(
                            kinds.find((candidate) => candidate === value),
                        )
                    }
                    options={(kinds.length === 0 ? [kind] : kinds).map(
                        (value) => ({
                            label: measurementKindName(t, value),
                            value,
                        }),
                    )}
                    value={kind}
                />
            }
            title={t('body.trend')}
        >
            {isLoading ? (
                <ChartSkeleton />
            ) : (
                <TrendChart
                    label={measurementKindName(t, kind)}
                    points={points}
                    tickTextOf={(scale) => unitTicks(format, scale, unit)}
                    valueText={(valueNumeric) =>
                        measurementValue(format, { unit, valueNumeric })
                    }
                />
            )}
        </ToolPanel>
    );
}

function weightChangeOf(
    rows: readonly MeasurementRow[],
    unitWeight: UnitWeight,
): null | WeightChange {
    const weights = rows.filter(
        ({ kind, unit }) =>
            kind === 'weight' &&
            MeasurementUnitConversion.canDisplay(unit, unitWeight),
    );
    const [latest] = weights;
    if (latest === undefined) return null;
    const cutoff = subDays(new Date(latest.takenAt), CHANGE_DAYS);
    const from = weights.find(({ takenAt }) => new Date(takenAt) <= cutoff);
    if (from === undefined) return null;
    const shown = ({ unit, valueNumeric }: MeasurementRow) =>
        MeasurementUnitConversion.toDisplay(valueNumeric, unit, unitWeight);
    return { from, value: shown(latest) - shown(from) };
}
