'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { idSelectKey } from '~/app/[locale]/(dashboard)/profile/_components/idSelectKey';
import {
    formatProfileDate,
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import {
    FormNumberField,
    FormSelectField,
    type FormSelectOption,
} from '~/components/FormFields';
import { ListLimitNote } from '~/components/ListLimitNote';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import { deleteRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import {
    type ReadingCreateAdminInput,
    readingCreateAdminSchema,
} from '~/lib/schemas/sensor-hub';
import { useSensorText } from '~/lib/sensors/useSensorText';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';
import { SensorHubScopeFilters, useSensorHubScope } from './SensorHubScope';
import { useDeviceNames } from './useHubNames';

type SensorMapping = { device_id: number; sensor_id: number };
type SensorOption = { id: number; name: string; unit: null | string };

const READING_LIMIT = 500;

export function ReadingsPanel() {
    type ReadingRow = {
        created_at: Date;
        device_id: number;
        id: number;
        location_id: number;
        sensor_id: number;
        value: number;
    };
    const { format, t } = useText('sensorHub');
    const sensorText = useSensorText();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const locations = useQuery(api.location.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const sensors = useQuery(api.sensor.listAdmin.queryOptions());
    const mappings = useQuery(api.sensor.listDeviceMappings.queryOptions());

    const scope = useSensorHubScope();
    const [selected, setSelected] = useState<ReadingRow[]>([]);

    const readings = useQuery(
        api.reading.listAdmin.queryOptions({
            device_id: scope.scope.deviceId,
            limit: READING_LIMIT,
            location_id: scope.scope.locationId,
            sensor_id: scope.scope.sensorId,
        }),
    );

    const del = useMutation(
        api.reading.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('readings.deleted'));
                await queryClient.invalidateQueries(
                    api.reading.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const delBulk = useMutation(
        api.reading.deleteBulk.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async (r) => {
                toast.success(t('readings.deletedMany', { count: r.deleted }));
                setSelected([]);
                await queryClient.invalidateQueries(
                    api.reading.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const readingCreateMutation = useMutation(
        api.reading.createAdmin.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('readings.created'));
                await queryClient.invalidateQueries(
                    api.reading.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const deleteSelected = () =>
        delBulk.mutate({ ids: selected.map(({ id }) => id) });
    const [newOpen, setNewOpen] = useState(false);

    const rows = readings.data ?? [];
    const sensorMap = useMemo(
        () => new Map(sensors.data?.map((s) => [s.id, s])),
        [sensors.data],
    );
    const deviceNames = useDeviceNames(devices.data);

    const columns = useMemo<DataTableColumn<ReadingRow>[]>(() => {
        const valueWithUnit = (reading: ReadingRow): string => {
            const unit = sensorMap.get(reading.sensor_id)?.unit;
            return sensorText.valueOf(reading.value, unit);
        };
        const describeReading = (reading: ReadingRow): string =>
            t('readings.summary', {
                time: formatProfileDate(
                    format,
                    reading.created_at,
                    ProfileDatePrecision.Minute,
                ),
                value: valueWithUnit(reading),
            });
        return [
            {
                cell: ({ row }) => (
                    <Checkbox
                        aria-label={t('readings.selectRow')}
                        checked={row.getIsSelected()}
                        onCheckedChange={(v) => row.toggleSelected(!!v)}
                    />
                ),
                enableSorting: false,
                header: ({ table }) => (
                    <Checkbox
                        aria-label={t('readings.selectPage')}
                        checked={
                            table.getIsAllPageRowsSelected() ||
                            (table.getIsSomePageRowsSelected() &&
                                'indeterminate')
                        }
                        onCheckedChange={(v) =>
                            table.toggleAllPageRowsSelected(!!v)
                        }
                    />
                ),
                id: 'select',
                meta: { isHiddenInCards: true },
            },
            {
                accessorFn: (row) => {
                    const name = sensorMap.get(row.sensor_id)?.name;
                    return name === undefined
                        ? t('scope.unknownSensor', {
                              id: String(row.sensor_id),
                          })
                        : sensorText.nameOf(name);
                },
                cell: ({ getValue, row }) => (
                    <span className="flex items-center gap-3">
                        <Checkbox
                            aria-label={t('readings.selectRow')}
                            checked={row.getIsSelected()}
                            className="relative hidden size-5 before:absolute before:-inset-2.5 table-cards:block"
                            onCheckedChange={(v) => row.toggleSelected(!!v)}
                        />
                        <PrimaryCell>{String(getValue())}</PrimaryCell>
                    </span>
                ),
                header: t('readings.sensor'),
                id: 'sensor',
                meta: { isRowHeader: true },
                sortFn: sortByText(format),
            },
            {
                accessorFn: (row) =>
                    deviceNames.get(row.device_id) ??
                    t('scope.unknownDevice', { id: String(row.device_id) }),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: t('readings.device'),
                id: 'device',
                sortFn: sortByText(format),
            },
            {
                accessorKey: 'value',
                cell: ({ row }) => (
                    <MutedCell>{valueWithUnit(row.original)}</MutedCell>
                ),
                header: t('readings.value'),
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorKey: 'created_at',
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Minute}
                        value={row.original.created_at}
                    />
                ),
                header: t('readings.recordedAt'),
                meta: { kind: DataTableColumnKind.Date },
            },
            rowActionsColumn<ReadingRow>({
                actionsOf: (reading) => [
                    deleteRowAction({
                        description: t('readings.deleteManyDescription'),
                        onDelete: () => del.mutate({ id: reading.id }),
                        title: t('readings.deleteTitle', {
                            reading: describeReading(reading),
                        }),
                    }),
                ],
                isPendingOf: (reading) =>
                    del.isPending && del.variables.id === reading.id,
                labelOf: describeReading,
            }),
        ];
    }, [del, deviceNames, format, sensorMap, sensorText, t]);

    return (
        <Dialog onOpenChange={setNewOpen} open={newOpen}>
            <NewItemAction label={t('readings.new')} />
            <LoadedContent noun={t('readings.noun')} query={readings}>
                <LoadNotice
                    className="mb-3"
                    noun={t('locations.noun')}
                    query={locations}
                />
                <LoadNotice
                    className="mb-3"
                    noun={t('devices.noun')}
                    query={devices}
                />
                <LoadNotice
                    className="mb-3"
                    noun={t('sensors.noun')}
                    query={sensors}
                />
                {!readings.isPending && !scope.isActive && rows.length === 0 ? (
                    <ProfileCollectionEmpty
                        description={t('readings.emptyDescription')}
                        icon={Activity}
                        noun={t('readings.noun')}
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={rows}
                        emptyState={
                            <NoMatchesState
                                icon={Activity}
                                noun={t('readings.noun')}
                            />
                        }
                        filterPlaceholder={t('readings.search')}
                        hasExternalFilters={scope.isActive}
                        headerActions={
                            <SensorHubScopeFilters
                                controller={scope}
                                devices={devices.data ?? []}
                                locations={locations.data ?? []}
                                sensors={sensors.data ?? []}
                            />
                        }
                        initialSorting={[{ desc: true, id: 'created_at' }]}
                        isLoading={readings.isPending}
                        onResetFilters={scope.reset}
                        onRowSelectionChange={setSelected}
                        rowId={(r) => String(r.id)}
                        rowSelection
                    />
                )}
                <ListLimitNote
                    className="mt-3"
                    count={rows.length}
                    limit={READING_LIMIT}
                    noun="readings"
                />
                {selected.length > 0 && (
                    <div className="sticky bottom-0 z-20 -mx-(--card-gutter) mt-3 flex justify-end border-t border-line bg-ground px-(--card-gutter) py-3">
                        <DeleteSelectedButton
                            className="max-md:w-full"
                            count={selected.length}
                            onConfirm={deleteSelected}
                        />
                    </div>
                )}
            </LoadedContent>
            {newOpen && (
                <NewReadingDialog
                    devices={(devices.data ?? []).map((d) => ({
                        label: deviceNames.get(d.id) ?? d.name,
                        value: d.id,
                    }))}
                    devicesQuery={devices}
                    mappings={mappings.data}
                    mappingsQuery={mappings}
                    onClose={() => setNewOpen(false)}
                    onSubmit={(v) =>
                        readingCreateMutation.mutate(v, {
                            onSuccess: () => setNewOpen(false),
                        })
                    }
                    pending={readingCreateMutation.isPending}
                    sensors={(sensors.data ?? []).map((s) => ({
                        id: s.id,
                        name: sensorText.nameOf(s.name),
                        unit: sensorText.unitOf(s.unit),
                    }))}
                    sensorsQuery={sensors}
                />
            )}
        </Dialog>
    );
}

function DeleteSelectedButton({
    className,
    count,
    onConfirm,
}: {
    readonly className?: string;
    readonly count: number;
    readonly onConfirm: () => void;
}) {
    const { format, t } = useText('sensorHub.readings');
    return (
        <ConfirmDialog
            confirmLabel={t('deleteConfirm')}
            description={t('deleteManyDescription')}
            onConfirm={onConfirm}
            title={t('deleteManyTitle', { count })}
        >
            <Button
                aria-label={t('deleteMany', { count })}
                className={cn('tabular-nums', className)}
                variant="destructive"
            >
                <Trash2 />
                {t('deleteSelected', { count: format.count(count) })}
            </Button>
        </ConfirmDialog>
    );
}

function NewReadingDialog({
    devices,
    devicesQuery,
    mappings,
    mappingsQuery,
    onClose,
    onSubmit,
    pending,
    sensors,
    sensorsQuery,
}: {
    devices: FormSelectOption<number>[];
    devicesQuery: LoadedQuery;
    mappings: SensorMapping[] | undefined;
    mappingsQuery: LoadedQuery;
    onClose: () => void;
    onSubmit: (v: ReadingCreateAdminInput) => void;
    pending: boolean;
    sensors: SensorOption[];
    sensorsQuery: LoadedQuery;
}) {
    const { format, t } = useText('sensorHub.readings');
    const hub = useTranslations('sensorHub');
    const form = useForm<ReadingCreateAdminInput>({
        defaultValues: { deviceId: 0, sensorId: 0, value: NaN },
        resolver: zodResolver(readingCreateAdminSchema),
    });
    const sensorId = useWatch({ control: form.control, name: 'sensorId' });
    const deviceId = useWatch({ control: form.control, name: 'deviceId' });
    const sensorIdsOf = (id: number) =>
        new Set(
            mappings
                ?.filter((mapping) => mapping.device_id === id)
                .map((mapping) => mapping.sensor_id),
        );
    const deviceSensorIds = sensorIdsOf(deviceId);
    const deviceSensors = sensors.filter((s) => deviceSensorIds.has(s.id));
    const hasNoSensors =
        deviceId > 0 && mappings !== undefined && deviceSensorIds.size === 0;
    const selectedUnit = sensors.find((s) => s.id === sensorId)?.unit;
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel={t('create')}
            title={t('new')}
        >
            <LoadNotice noun={hub('devices.noun')} query={devicesQuery} />
            <LoadNotice noun={hub('sensors.noun')} query={sensorsQuery} />
            <LoadNotice noun={t('mappingsNoun')} query={mappingsQuery} />
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label={t('device')}
                name="deviceId"
                onValueChange={(id) => {
                    form.clearErrors('sensorId');
                    if (!sensorIdsOf(id).has(form.getValues('sensorId')))
                        form.setValue('sensorId', 0);
                }}
                options={devices}
                placeholder={t('pickDevice')}
            />
            <FormSelectField
                control={form.control}
                isDisabled={deviceSensors.length === 0}
                keyOf={idSelectKey}
                label={t('sensor')}
                name="sensorId"
                options={deviceSensors.map((s) => ({
                    label: s.unit ? `${s.name} (${s.unit})` : s.name,
                    value: s.id,
                }))}
                placeholder={t(hasNoSensors ? 'noSensors' : 'pickSensor')}
            />
            <FormNumberField
                control={form.control}
                label={
                    selectedUnit
                        ? t('valueWithUnit', { unit: selectedUnit })
                        : t('value')
                }
                name="value"
                placeholder={format.number(21.5)}
            />
        </FormDialog>
    );
}
