'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { subDays } from 'date-fns';
import { LineChart, Plus, Ruler } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { labelColumn } from '~/app/[locale]/(dashboard)/profile/lifting/_components/shared/labelColumn';
import { ChartSkeleton } from '~/components/ChartSkeleton';
import { FilterToolbar } from '~/components/FilterToolbar';
import { LoadedContent, LoadNotice } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { deleteRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { StatStrip } from '~/components/StatStrip';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
    type DataTableSlot,
} from '~/components/ui/data-table';
import { DataTableDateRange } from '~/components/ui/data-table-date-range';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { DatePicker } from '~/components/ui/date-picker';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { SkeletonText } from '~/components/ui/skeleton';
import { Textarea } from '~/components/ui/textarea';
import { ToolbarSelect } from '~/components/ui/toolbar-select';
import {
    useDisplayDate,
    useDisplayDateTime,
} from '~/components/useDisplayDateTime';
import { useToday } from '~/components/useToday';
import { type LocaleFormat } from '~/lib/i18n/LocaleFormat';
import { type TextContext, type Translator } from '~/lib/i18n/Translator';
import { useText } from '~/lib/i18n/useText';
import { MeasurementUnitConversion } from '~/lib/lifting/format';
import {
    type CreateMeasurementInput,
    measurementInputSchema,
} from '~/lib/lifting/schemas';
import {
    MEASUREMENT_KIND_VALUES,
    MEASUREMENT_UNIT_VALUES,
    type MeasurementKind,
    type MeasurementUnit,
    type UnitLength,
    type UnitWeight,
} from '~/lib/lifting/types';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { INITIAL_MEASUREMENT_KIND } from './initialQueries';
import { TrendChart } from './TrendChart';

type MeasurementRow = RouterOutputs['lifting']['measurement']['list'][number];

const TAPE_KINDS: ReadonlySet<MeasurementKind> = new Set([
    'arm_l',
    'arm_r',
    'calf_l',
    'calf_r',
    'chest',
    'hip',
    'neck',
    'thigh_l',
    'thigh_r',
    'waist',
]);

const MEASUREMENT_FRACTION_DIGITS = 3;

interface Stats {
    bodyfat: MeasurementRow | undefined;
    total: number;
    weight: MeasurementRow | undefined;
    weightDelta30d: null | number;
}

export function BodyView() {
    const { t } = useText('lifting');
    const today = useToday();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const settings = useQuery(api.lifting.settings.get.queryOptions());
    const unitWeight = settings.data?.unitWeight ?? 'kg';
    const unitLength = settings.data?.unitLength ?? 'cm';

    const measurements = useQuery(
        api.lifting.measurement.list.queryOptions({}),
    );

    const create = useMutation(
        api.lifting.measurement.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('body.saved'));
                await queryClient.invalidateQueries(
                    api.lifting.measurement.list.pathFilter(),
                );
            },
        }),
    );
    const remove = useMutation(
        api.lifting.measurement.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.lifting.measurement.list.pathFilter(),
                ),
        }),
    );

    const rows = useMemo(() => measurements.data ?? [], [measurements.data]);
    const stats = useStats(rows, unitWeight);
    const areMeasurementsUnavailable =
        measurements.isError && measurements.data === undefined;

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={t('nouns.unitSettings')} query={settings} />
            <AddMeasurementCard
                isUnitPending={settings.isPending}
                onCreate={(v) => create.mutate(v)}
                pending={create.isPending}
                unitLength={unitLength}
                unitWeight={unitWeight}
            />

            {!areMeasurementsUnavailable && (
                <BodyStatStrip
                    isLoading={measurements.isPending}
                    stats={stats}
                />
            )}

            <MeasurementTrendChart
                unitLength={unitLength}
                unitWeight={unitWeight}
            />

            <ToolPanel
                contentClassName="flex flex-col gap-4"
                title={t('body.history')}
            >
                <LoadedContent noun={t('body.noun')} query={measurements}>
                    {!measurements.isPending && rows.length === 0 ? (
                        <EmptyState
                            description={t('body.emptyDescription')}
                            icon={Ruler}
                            title={t('body.emptyTitle')}
                        />
                    ) : (
                        <MeasurementsHistoryTable
                            headerActions={(table) => (
                                <>
                                    <DataTableFacetSelect
                                        column={table.getColumn('kind')}
                                        format={(kind) => (
                                            <span className="capitalize">
                                                {kind}
                                            </span>
                                        )}
                                        label={t('shared.kind')}
                                        placeholder={t('shared.allKinds')}
                                    />
                                    <DataTableFacetSelect
                                        column={table.getColumn('unit')}
                                        label={t('body.unit')}
                                        placeholder={t('body.allUnits')}
                                    />
                                    <DataTableDateRange
                                        column={table.getColumn('takenAt')}
                                        label={t('body.loggedDate')}
                                        maxDate={today}
                                        placeholder={t('shared.anyTime')}
                                    />
                                </>
                            )}
                            isLoading={measurements.isPending}
                            onDelete={(id) => remove.mutate({ id })}
                            rows={rows}
                        />
                    )}
                </LoadedContent>
            </ToolPanel>
        </div>
    );
}

function AddMeasurementCard({
    isUnitPending,
    onCreate,
    pending,
    unitLength,
    unitWeight,
}: {
    isUnitPending: boolean;
    onCreate: (v: CreateMeasurementInput) => void;
    pending: boolean;
    unitLength: UnitLength;
    unitWeight: UnitWeight;
}) {
    const { t } = useText('lifting');
    const today = useToday();
    const form = useForm<CreateMeasurementInput>({
        defaultValues: {
            kind: 'weight',
            notes: '',
            unit: defaultUnitFor('weight', unitWeight, unitLength),
            valueNumeric: 0,
        },
        resolver: zodResolver(measurementInputSchema),
    });
    const formId = useId();

    const kind = useWatch({ control: form.control, name: 'kind' });

    useEffect(() => {
        form.setValue('unit', defaultUnitFor(kind, unitWeight, unitLength));
    }, [kind, unitWeight, unitLength, form]);

    useEffect(() => {
        form.setValue('takenAt', new Date());
    }, [form]);

    const onSubmit = form.handleSubmit((values) => {
        onCreate({
            ...values,
            notes: values.notes?.trim() ? values.notes : null,
        });
        form.reset({
            kind: values.kind,
            notes: '',
            takenAt: new Date(),
            unit: values.unit,
            valueNumeric: 0,
        });
    });

    return (
        <ToolPanel title={t('body.add')}>
            <form className="flex flex-col gap-4" onSubmit={onSubmit}>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Controller
                        control={form.control}
                        name="kind"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel
                                    className="text-xs text-muted-foreground"
                                    htmlFor={`${formId}-kind`}
                                >
                                    {t('shared.kind')}
                                </FieldLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                >
                                    <SelectTrigger
                                        aria-invalid={fieldState.invalid}
                                        id={`${formId}-kind`}
                                    >
                                        <SelectValue>
                                            <span className="capitalize">
                                                {measurementKindName(
                                                    t,
                                                    field.value,
                                                )}
                                            </span>
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {MEASUREMENT_KIND_VALUES.map((k) => (
                                            <SelectItem key={k} value={k}>
                                                <span className="capitalize">
                                                    {measurementKindName(t, k)}
                                                </span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                    <Controller
                        control={form.control}
                        name="valueNumeric"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel
                                    className="text-xs text-muted-foreground"
                                    htmlFor={`${formId}-valueNumeric`}
                                >
                                    {t('body.value')}
                                </FieldLabel>
                                <Input
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-valueNumeric`}
                                    inputMode="decimal"
                                    onChange={(event) => {
                                        const n = Number(event.target.value);
                                        field.onChange(
                                            Number.isFinite(n) ? n : 0,
                                        );
                                    }}
                                    ref={field.ref}
                                    step="any"
                                    type="number"
                                    value={field.value}
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                    <Controller
                        control={form.control}
                        name="unit"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel
                                    className="text-xs text-muted-foreground"
                                    htmlFor={`${formId}-unit`}
                                >
                                    {t('body.unit')}
                                </FieldLabel>
                                <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                >
                                    <SelectTrigger
                                        aria-invalid={fieldState.invalid}
                                        id={`${formId}-unit`}
                                    >
                                        <SelectValue>
                                            {isUnitPending ? (
                                                <SkeletonText className="w-8" />
                                            ) : (
                                                field.value
                                            )}
                                        </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {MEASUREMENT_UNIT_VALUES.map((u) => (
                                            <SelectItem key={u} value={u}>
                                                {u}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                    <Controller
                        control={form.control}
                        name="takenAt"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel
                                    className="text-xs text-muted-foreground"
                                    htmlFor={`${formId}-takenAt`}
                                >
                                    {t('body.when')}
                                </FieldLabel>
                                <DatePicker
                                    className="w-full"
                                    id={`${formId}-takenAt`}
                                    maxDate={today}
                                    onChange={(d) =>
                                        field.onChange(d ?? undefined)
                                    }
                                    placeholder={
                                        field.value === undefined &&
                                        !fieldState.isDirty
                                            ? ''
                                            : undefined
                                    }
                                    value={field.value}
                                />
                                <FieldError errors={[fieldState.error]} />
                            </Field>
                        )}
                    />
                </div>
                <Controller
                    control={form.control}
                    name="notes"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel
                                className="text-xs text-muted-foreground"
                                htmlFor={`${formId}-notes`}
                            >
                                {t('body.notesOptional')}
                            </FieldLabel>
                            <Textarea
                                aria-invalid={fieldState.invalid}
                                className="min-h-16 text-sm"
                                id={`${formId}-notes`}
                                placeholder={t('body.notesPlaceholder')}
                                {...field}
                                value={field.value ?? ''}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <div className="flex justify-end">
                    <Button className="gap-2" disabled={pending} type="submit">
                        <Plus className="size-4" />
                        {t(pending ? 'shared.saving' : 'body.add')}
                    </Button>
                </div>
            </form>
        </ToolPanel>
    );
}

function BodyStatStrip({
    isLoading,
    stats,
}: {
    isLoading: boolean;
    stats: Stats;
}) {
    const formatDate = useDisplayDate();
    const { format, t } = useText('lifting');
    const deltaLabel =
        stats.weightDelta30d === null ? (
            <MissingValue reason={t('body.deltaMissing')} />
        ) : (
            `${stats.weightDelta30d >= 0 ? '+' : ''}${format.decimal(stats.weightDelta30d, 1, 1)}`
        );
    return (
        <StatStrip
            isLoading={isLoading}
            items={[
                {
                    id: 'entries',
                    label: t('body.entries'),
                    value: stats.total.toString(),
                },
                {
                    caption: stats.weight
                        ? formatDate(stats.weight.takenAt)
                        : '\u{A0}',
                    id: 'latest-weight',
                    label: t('body.latestWeight'),
                    value: stats.weight ? (
                        measurementValue(format, stats.weight)
                    ) : (
                        <MissingValue />
                    ),
                },
                {
                    caption: stats.bodyfat
                        ? formatDate(stats.bodyfat.takenAt)
                        : '\u{A0}',
                    id: 'latest-bodyfat',
                    label: t('body.latestBodyfat'),
                    value: stats.bodyfat ? (
                        measurementValue(format, stats.bodyfat)
                    ) : (
                        <MissingValue />
                    ),
                },
                {
                    caption: t('body.deltaCaption'),
                    id: 'weight-30-day',
                    label: t('body.weightDelta'),
                    value: deltaLabel,
                },
            ]}
        />
    );
}

function defaultUnitFor(
    kind: MeasurementKind,
    unitWeight: UnitWeight,
    unitLength: UnitLength,
): MeasurementUnit {
    if (kind === 'bodyfat') return '%';
    return TAPE_KINDS.has(kind) ? unitLength : unitWeight;
}

function measurementKindName(t: Translator<'lifting'>, value: string): string {
    const known = MEASUREMENT_KIND_VALUES.find((kind) => kind === value);
    return known === undefined ? value : t(`labels.measurementKinds.${known}`);
}

function measurementLabel(
    { format, t }: TextContext<'lifting'>,
    measurement: MeasurementRow,
): string {
    return `${measurementKindName(t, measurement.kind)} ${measurementValue(format, measurement)}`;
}

function MeasurementsHistoryTable({
    headerActions,
    isLoading,
    onDelete,
    rows,
}: {
    headerActions?: DataTableSlot<MeasurementRow>;
    isLoading: boolean;
    onDelete: (id: string) => void;
    rows: MeasurementRow[];
}) {
    const formatDateTime = useDisplayDateTime();
    const { format, t } = useText('lifting');
    const columns = useMemo<DataTableColumn<MeasurementRow>[]>(
        () => [
            {
                ...labelColumn(format, (r: MeasurementRow) =>
                    measurementKindName(t, r.kind),
                ),
                cell: ({ row }) => (
                    <span className="capitalize">
                        {measurementKindName(t, row.original.kind)}
                    </span>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('shared.kind'),
                id: 'kind',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (r) => r.valueNumeric,
                cell: ({ row }) => (
                    <span className="font-semibold tabular-nums">
                        {measurementValue(format, row.original)}
                    </span>
                ),
                header: t('body.value'),
                id: 'value',
            },
            {
                accessorFn: (r) => r.unit,
                filterFn: DataTableFilterFunction.Equals,
                header: t('body.unit'),
                id: 'unit',
            },
            {
                accessorFn: (r) => new Date(r.takenAt).getTime(),
                cell: ({ row }) => (
                    <span className="text-muted-foreground tabular-nums">
                        {formatDateTime(row.original.takenAt)}
                    </span>
                ),
                filterFn: DataTableFilterFunction.InNumberRange,
                header: t('body.logged'),
                id: 'takenAt',
            },
            {
                accessorFn: (r) => r.notes ?? '',
                cell: ({ row }) =>
                    row.original.notes ? (
                        <span className="text-muted-foreground">
                            {row.original.notes}
                        </span>
                    ) : (
                        <MissingValue />
                    ),
                header: t('body.notes'),
                id: 'notes',
            },
            rowActionsColumn<MeasurementRow>({
                actionsOf: (measurement) => [
                    deleteRowAction({
                        description: t('body.deleteDescription', {
                            measurement: measurementLabel(
                                { format, t },
                                measurement,
                            ),
                        }),
                        onDelete: () => onDelete(measurement.id),
                        title: t('body.deleteTitle'),
                    }),
                ],
                labelOf: (measurement) =>
                    measurementLabel({ format, t }, measurement),
            }),
        ],
        [format, formatDateTime, onDelete, t],
    );

    return (
        <DataTable<MeasurementRow>
            columns={columns}
            data={rows}
            emptyState={<NoMatchesState icon={Ruler} noun={t('body.noun')} />}
            headerActions={headerActions}
            initialColumnVisibility={{ unit: false }}
            isLoading={isLoading}
            rowId={(r) => r.id}
        />
    );
}

function MeasurementTrendChart({
    unitLength,
    unitWeight,
}: {
    unitLength: UnitLength;
    unitWeight: UnitWeight;
}) {
    const formatDate = useDisplayDate();
    const { format, t } = useText('lifting');
    const api = useTRPC();
    const [chartKind, setChartKind] = useState<MeasurementKind>(
        INITIAL_MEASUREMENT_KIND,
    );

    const trendData = useQuery(
        api.lifting.measurement.list.queryOptions({
            kind: chartKind,
        }),
    );

    const displayUnit = defaultUnitFor(chartKind, unitWeight, unitLength);

    const chartPoints = useMemo(
        () =>
            (trendData.data ?? [])
                .toReversed()
                .filter((r) =>
                    MeasurementUnitConversion.canDisplay(r.unit, displayUnit),
                )
                .map((r) => ({
                    date: formatDate(r.takenAt),
                    value: MeasurementUnitConversion.toDisplay(
                        r.valueNumeric,
                        r.unit,
                        displayUnit,
                    ),
                })),
        [displayUnit, formatDate, trendData.data],
    );

    return (
        <ToolPanel title={t('body.trend')}>
            <FilterToolbar label={t('shared.trendFilters')}>
                <ToolbarSelect
                    label={t('body.trendMeasurement')}
                    onValueChange={(v) => {
                        const kind = MEASUREMENT_KIND_VALUES.find(
                            (k) => k === v,
                        );
                        if (kind) setChartKind(kind);
                    }}
                    options={MEASUREMENT_KIND_VALUES.map((k) => ({
                        label: (
                            <span className="capitalize">
                                {measurementKindName(t, k)}
                            </span>
                        ),
                        value: k,
                    }))}
                    value={chartKind}
                />
            </FilterToolbar>
            <LoadedContent noun={t('nouns.trend')} query={trendData}>
                {trendData.isPending ? (
                    <ChartSkeleton />
                ) : chartPoints.length === 0 ? (
                    <EmptyState
                        description={t('body.trendEmptyDescription')}
                        icon={LineChart}
                        title={t('shared.noDataYet')}
                    />
                ) : (
                    <TrendChart
                        area={{ dataKey: 'value' }}
                        config={{
                            value: {
                                color: 'var(--chart-1)',
                                label: t('body.value'),
                            },
                        }}
                        data={chartPoints}
                        tooltip={{ labelKey: 'date', nameKey: 'value' }}
                        xAxis={{ dataKey: 'date' }}
                        yAxis={{
                            tickFormatter: (v: number) =>
                                measurementValue(format, {
                                    unit: displayUnit,
                                    valueNumeric: v,
                                }),
                        }}
                    />
                )}
            </LoadedContent>
        </ToolPanel>
    );
}

function measurementValue(
    format: LocaleFormat,
    { unit, valueNumeric }: Pick<MeasurementRow, 'unit' | 'valueNumeric'>,
): string {
    return `${format.decimal(valueNumeric, MEASUREMENT_FRACTION_DIGITS)} ${unit}`;
}

function useStats(rows: MeasurementRow[], unitWeight: UnitWeight): Stats {
    return useMemo(() => {
        const latestByKind = new Map<MeasurementKind, MeasurementRow>();
        for (const r of rows) {
            if (!latestByKind.has(r.kind)) {
                latestByKind.set(r.kind, r);
            }
        }
        const weight = latestByKind.get('weight');
        const bodyfat = latestByKind.get('bodyfat');

        const inDisplayUnit = (row: MeasurementRow): number =>
            MeasurementUnitConversion.toDisplay(
                row.valueNumeric,
                row.unit,
                unitWeight,
            );
        let weightDelta30d: null | number = null;
        if (
            weight &&
            MeasurementUnitConversion.canDisplay(weight.unit, unitWeight)
        ) {
            const cutoff = subDays(new Date(weight.takenAt), 30);
            const past = rows
                .filter(
                    (r) =>
                        r.kind === 'weight' &&
                        MeasurementUnitConversion.canDisplay(
                            r.unit,
                            unitWeight,
                        ),
                )
                .find((r) => new Date(r.takenAt) <= cutoff);
            if (past) {
                weightDelta30d = inDisplayUnit(weight) - inDisplayUnit(past);
            }
        }

        return { bodyfat, total: rows.length, weight, weightDelta30d };
    }, [rows, unitWeight]);
}
