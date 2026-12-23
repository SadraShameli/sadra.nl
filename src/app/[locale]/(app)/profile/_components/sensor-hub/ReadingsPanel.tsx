'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { idSelectKey } from '~/app/[locale]/(app)/profile/_components/idSelectKey';
import {
    formatProfileDate,
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
    sortByText,
} from '~/app/[locale]/(app)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import {
    FormNumberField,
    FormSelectField,
    type FormSelectOption,
} from '~/components/FormFields';
import { deleteRowAction, rowActionsColumn } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { Checkbox } from '~/components/ui/checkbox';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { Dialog, DialogTrigger } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import {
    type ReadingCreateAdminInput,
    readingCreateAdminSchema,
} from '~/lib/schemas/sensor-hub';
import { useTRPC } from '~/trpc/react';

import { SensorHubScopeFilters, useSensorHubScope } from './SensorHubScope';

const RAW_READING_FRACTION_DIGITS = 10;

type SensorOption = { id: number; name: string; unit: null | string };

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
    const api = useTRPC();
    const queryClient = useQueryClient();
    const locations = useQuery(api.location.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const sensors = useQuery(api.sensor.listAdmin.queryOptions());

    const scope = useSensorHubScope();
    const [selected, setSelected] = useState<ReadingRow[]>([]);

    const readings = useQuery(
        api.reading.listAdmin.queryOptions({
            device_id: scope.scope.deviceId,
            limit: 500,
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
                toast.success(
                    t('readings.deletedMany', { count: String(r.deleted) }),
                );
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
    const [newOpen, setNewOpen] = useState(false);

    const rows = readings.data ?? [];
    const sensorMap = useMemo(
        () => new Map(sensors.data?.map((s) => [s.id, s])),
        [sensors.data],
    );
    const deviceMap = useMemo(
        () => new Map(devices.data?.map((d) => [d.id, d.name])),
        [devices.data],
    );

    const columns = useMemo<DataTableColumn<ReadingRow>[]>(() => {
        const valueWithUnit = (reading: ReadingRow): string => {
            const unit = sensorMap.get(reading.sensor_id)?.unit;
            const value = format.decimal(
                reading.value,
                RAW_READING_FRACTION_DIGITS,
            );
            return unit ? `${value} ${unit}` : value;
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
            },
            {
                accessorKey: 'value',
                cell: ({ row }) => (
                    <PrimaryCell>{valueWithUnit(row.original)}</PrimaryCell>
                ),
                header: t('readings.value'),
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) =>
                    sensorMap.get(row.sensor_id)?.name ??
                    t('scope.unknownSensor', { id: String(row.sensor_id) }),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: t('readings.sensor'),
                id: 'sensor',
                sortFn: sortByText(format),
            },
            {
                accessorFn: (row) =>
                    deviceMap.get(row.device_id) ??
                    t('scope.unknownDevice', { id: String(row.device_id) }),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: t('readings.device'),
                id: 'device',
                sortFn: sortByText(format),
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
            },
            rowActionsColumn<ReadingRow>({
                actionsOf: (reading) => [
                    deleteRowAction({
                        description: `${describeReading(reading)}.`,
                        onDelete: () => del.mutate({ id: reading.id }),
                        title: t('readings.deleteTitle'),
                    }),
                ],
                isPendingOf: (reading) =>
                    del.isPending && del.variables.id === reading.id,
                labelOf: describeReading,
            }),
        ];
    }, [del, deviceMap, format, sensorMap, t]);

    const newButton = (
        <DialogTrigger asChild>
            <Button size="sm">
                <Plus className="size-4" />
                {t('readings.new')}
            </Button>
        </DialogTrigger>
    );

    return (
        <Dialog onOpenChange={setNewOpen} open={newOpen}>
            <ToolPanel
                actions={
                    <>
                        {selected.length > 0 && (
                            <ConfirmDialog
                                confirmLabel={t('readings.deleteConfirm')}
                                description={t(
                                    'readings.deleteManyDescription',
                                )}
                                onConfirm={() =>
                                    delBulk.mutate({
                                        ids: selected.map((r) => r.id),
                                    })
                                }
                                title={t('readings.deleteManyTitle', {
                                    count: String(selected.length),
                                })}
                            >
                                <Button size="sm" variant="destructive">
                                    <Trash2 className="size-4" />
                                    {t('readings.deleteMany', {
                                        count: String(selected.length),
                                    })}
                                </Button>
                            </ConfirmDialog>
                        )}
                        {newButton}
                    </>
                }
                description={t('readings.description')}
                title={t('readings.title')}
            >
                {!readings.isLoading && !scope.isActive && rows.length === 0 ? (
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
                        isLoading={readings.isLoading}
                        onResetFilters={scope.reset}
                        onRowSelectionChange={setSelected}
                        rowId={(r) => String(r.id)}
                        rowSelection
                        showFilter
                    />
                )}
            </ToolPanel>
            <NewReadingDialog
                devices={(devices.data ?? []).map((d) => ({
                    label: d.name,
                    value: d.id,
                }))}
                onClose={() => setNewOpen(false)}
                onSubmit={(v) =>
                    readingCreateMutation.mutate(v, {
                        onSuccess: () => setNewOpen(false),
                    })
                }
                pending={readingCreateMutation.isPending}
                sensors={(sensors.data ?? []).map((s) => ({
                    id: s.id,
                    name: s.name,
                    unit: s.unit,
                }))}
            />
        </Dialog>
    );
}

function NewReadingDialog({
    devices,
    onClose,
    onSubmit,
    pending,
    sensors,
}: {
    devices: FormSelectOption<number>[];
    onClose: () => void;
    onSubmit: (v: ReadingCreateAdminInput) => void;
    pending: boolean;
    sensors: SensorOption[];
}) {
    const { t } = useText('sensorHub.readings');
    const form = useForm<ReadingCreateAdminInput>({
        defaultValues: { deviceId: 0, sensorId: 0, value: 0 },
        resolver: zodResolver(readingCreateAdminSchema),
    });
    const sensorId = useWatch({ control: form.control, name: 'sensorId' });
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
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label={t('device')}
                name="deviceId"
                options={devices}
                placeholder={t('pickDevice')}
            />
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label={t('sensor')}
                name="sensorId"
                options={sensors.map((s) => ({
                    label: s.unit ? `${s.name} (${s.unit})` : s.name,
                    value: s.id,
                }))}
                placeholder={t('pickSensor')}
            />
            <FormNumberField
                control={form.control}
                label={
                    selectedUnit
                        ? t('valueWithUnit', { unit: selectedUnit })
                        : t('value')
                }
                name="value"
            />
        </FormDialog>
    );
}
