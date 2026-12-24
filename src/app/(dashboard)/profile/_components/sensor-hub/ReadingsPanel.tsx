'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { idSelectKey } from '~/app/(dashboard)/profile/_components/idSelectKey';
import {
    formatProfileDate,
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
} from '~/app/(dashboard)/profile/_components/ProfileTable';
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
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import {
    type ReadingCreateAdminInput,
    readingCreateAdminSchema,
} from '~/lib/schemas/sensor-hub';
import { useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';
import { SensorHubScopeFilters, useSensorHubScope } from './SensorHubScope';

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
                toast.success('Reading deleted.');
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
                toast.success(`Deleted ${r.deleted} reading(s).`);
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
                toast.success('Reading created.');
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
            return unit
                ? `${String(reading.value)} ${unit}`
                : String(reading.value);
        };
        const describeReading = (reading: ReadingRow): string =>
            `${valueWithUnit(reading)} at ${formatProfileDate(reading.created_at, ProfileDatePrecision.Minute)}`;
        return [
            {
                cell: ({ row }) => (
                    <Checkbox
                        aria-label="Select row"
                        checked={row.getIsSelected()}
                        onCheckedChange={(v) => row.toggleSelected(!!v)}
                    />
                ),
                enableSorting: false,
                header: ({ table }) => (
                    <Checkbox
                        aria-label="Select all rows on this page"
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
                accessorFn: (row) =>
                    sensorMap.get(row.sensor_id)?.name ??
                    `sensor#${row.sensor_id}`,
                cell: ({ getValue }) => (
                    <PrimaryCell>{String(getValue())}</PrimaryCell>
                ),
                header: 'Sensor',
                id: 'sensor',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) =>
                    deviceMap.get(row.device_id) ?? `device#${row.device_id}`,
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: 'Device',
                id: 'device',
            },
            {
                accessorKey: 'value',
                cell: ({ row }) => (
                    <MutedCell>{valueWithUnit(row.original)}</MutedCell>
                ),
                header: 'Value',
            },
            {
                accessorKey: 'created_at',
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Minute}
                        value={row.original.created_at}
                    />
                ),
                header: 'Recorded',
            },
            rowActionsColumn<ReadingRow>({
                actionsOf: (reading) => [
                    deleteRowAction({
                        description: `${describeReading(reading)}.`,
                        onDelete: () => del.mutate({ id: reading.id }),
                        title: 'Delete reading?',
                    }),
                ],
                isPendingOf: (reading) =>
                    del.isPending && del.variables.id === reading.id,
                labelOf: describeReading,
            }),
        ];
    }, [del, deviceMap, sensorMap]);

    return (
        <Dialog onOpenChange={setNewOpen} open={newOpen}>
            <NewItemAction noun="reading" />
            <LoadedContent noun="readings" query={readings}>
                <LoadNotice
                    className="mb-3"
                    noun="locations"
                    query={locations}
                />
                <LoadNotice className="mb-3" noun="devices" query={devices} />
                <LoadNotice className="mb-3" noun="sensors" query={sensors} />
                {!readings.isLoading && !scope.isActive && rows.length === 0 ? (
                    <ProfileCollectionEmpty
                        description="Readings appear here as devices report them."
                        icon={Activity}
                        noun="readings"
                    />
                ) : (
                    <DataTable
                        columns={columns}
                        data={rows}
                        emptyState={
                            <NoMatchesState icon={Activity} noun="readings" />
                        }
                        filterPlaceholder="Search readings…"
                        hasExternalFilters={scope.isActive}
                        headerActions={
                            <SensorHubScopeFilters
                                controller={scope}
                                devices={devices.data ?? []}
                                locations={locations.data ?? []}
                                sensors={sensors.data ?? []}
                            />
                        }
                        isFlat
                        isLoading={readings.isLoading}
                        onResetFilters={scope.reset}
                        onRowSelectionChange={setSelected}
                        rowId={(r) => String(r.id)}
                        rowSelection
                        showFilter
                        toolbarEnd={
                            selected.length > 0 ? (
                                <ConfirmDialog
                                    confirmLabel="Delete"
                                    description="This cannot be undone."
                                    onConfirm={() =>
                                        delBulk.mutate({
                                            ids: selected.map((r) => r.id),
                                        })
                                    }
                                    title={
                                        <>
                                            Delete {selected.length} reading(s)?
                                        </>
                                    }
                                >
                                    <Button size="sm" variant="destructive">
                                        <Trash2 className="size-4" />
                                        Delete {selected.length}
                                    </Button>
                                </ConfirmDialog>
                            ) : undefined
                        }
                    />
                )}
                <ListLimitNote
                    className="mt-3"
                    count={rows.length}
                    limit={READING_LIMIT}
                    noun="readings"
                />
            </LoadedContent>
            {newOpen && (
                <NewReadingDialog
                    devices={(devices.data ?? []).map((d) => ({
                        label: d.name,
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
                        name: s.name,
                        unit: s.unit,
                    }))}
                    sensorsQuery={sensors}
                />
            )}
        </Dialog>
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
    const form = useForm<ReadingCreateAdminInput>({
        defaultValues: { deviceId: 0, sensorId: 0, value: 0 },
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
            submitLabel="Create"
            title="New reading"
        >
            <LoadNotice noun="devices" query={devicesQuery} />
            <LoadNotice noun="sensors" query={sensorsQuery} />
            <LoadNotice noun="sensors per device" query={mappingsQuery} />
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label="Device"
                name="deviceId"
                onValueChange={(id) => {
                    if (!sensorIdsOf(id).has(form.getValues('sensorId')))
                        form.setValue('sensorId', 0);
                }}
                options={devices}
                placeholder="Pick a device"
            />
            <FormSelectField
                control={form.control}
                isDisabled={deviceSensors.length === 0}
                keyOf={idSelectKey}
                label="Sensor"
                name="sensorId"
                options={deviceSensors.map((s) => ({
                    label: s.unit ? `${s.name} (${s.unit})` : s.name,
                    value: s.id,
                }))}
                placeholder={
                    hasNoSensors
                        ? 'This device has no sensors'
                        : 'Pick a sensor'
                }
            />
            <FormNumberField
                control={form.control}
                label={selectedUnit ? `Value (${selectedUnit})` : 'Value'}
                name="value"
            />
        </FormDialog>
    );
}
