'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Radio, Ruler } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';
import { Controller, useForm, useFormState } from 'react-hook-form';
import { toast } from 'sonner';

import {
    MutedCell,
    PrimaryCell,
    ProfileDateCell,
    ProfileDatePrecision,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { EditDialogContent } from '~/components/EditDialogContent';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import {
    deleteRowAction,
    editRowAction,
    RowActionKind,
    rowActionsColumn,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import {
    Dialog,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import {
    EmptyState,
    EmptyStateSize,
    NoMatchesState,
} from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { useLocaleFormat } from '~/lib/i18n/useText';
import {
    type SensorCreateInput,
    sensorCreateSchema,
    type SensorUnitCreateInput,
    sensorUnitCreateSchema,
    type SensorUnitUpdateInput,
    sensorUnitUpdateSchema,
} from '~/lib/schemas/sensor-hub';
import { useSensorText } from '~/lib/sensors/useSensorText';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';
import { SensorHubScopeFilters, useSensorHubScope } from './SensorHubScope';

type SensorRow = RouterOutputs['sensor']['listAdmin'][number];

const SKELETON_ROWS = 7;

type UnitRow = { id: number; value: string };

export function SensorsPanel() {
    const t = useTranslations('sensorHub.sensors');
    const hub = useTranslations('sensorHub');
    const format = useLocaleFormat();
    const sensorText = useSensorText();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const sensors = useQuery(api.sensor.listAdmin.queryOptions());
    const units = useQuery(api.sensorUnit.list.queryOptions());
    const locations = useQuery(api.location.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const mappings = useQuery(api.sensor.listDeviceMappings.queryOptions());
    const create = useMutation(
        api.sensor.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('created'));
                await queryClient.invalidateQueries(
                    api.sensor.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const update = useMutation(
        api.sensor.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('updated'));
                await queryClient.invalidateQueries(
                    api.sensor.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const del = useMutation(
        api.sensor.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('deleted'));
                await queryClient.invalidateQueries(
                    api.sensor.listAdmin.pathFilter(),
                );
            },
        }),
    );

    const [newOpen, setNewOpen] = useState(false);
    const [editing, setEditing] = useState<null | SensorRow>(null);
    const [unitsOpen, setUnitsOpen] = useState(false);
    const scope = useSensorHubScope();
    const { deviceId, locationId } = scope.scope;

    const unitOptions = units.data ?? [];
    const sensorRows = sensors.data;
    const unitsInUse = useMemo(() => {
        const uses = new Map<string, number>();
        const used = sensorRows ?? [];
        for (const { unit } of used) uses.set(unit, (uses.get(unit) ?? 0) + 1);
        return uses;
    }, [sensorRows]);
    const deviceRows = useMemo(() => devices.data ?? [], [devices.data]);

    const sensorLinks = useMemo(() => {
        const locationOfDevice = new Map(
            deviceRows.map((device) => [device.id, device.location_id]),
        );
        return (mappings.data ?? []).map((mapping) => ({
            deviceId: mapping.device_id,
            locationId: locationOfDevice.get(mapping.device_id),
            sensorId: mapping.sensor_id,
        }));
    }, [deviceRows, mappings.data]);

    const counts = useMemo(() => {
        const sensorsByLocation = new Map<number, Set<number>>();
        const device = new Map<number, number>();
        for (const link of sensorLinks) {
            device.set(link.deviceId, (device.get(link.deviceId) ?? 0) + 1);
            if (link.locationId === undefined) continue;
            const set = sensorsByLocation.get(link.locationId) ?? new Set();
            set.add(link.sensorId);
            sensorsByLocation.set(link.locationId, set);
        }
        const location = new Map(
            [...sensorsByLocation].map(([id, set]) => [id, set.size]),
        );
        return { device, location };
    }, [sensorLinks]);

    const rows = useMemo(() => {
        const all = sensors.data ?? [];
        if (deviceId === undefined && locationId === undefined) return all;
        const inScope = new Set(
            sensorLinks
                .filter(
                    (link) =>
                        (deviceId === undefined ||
                            link.deviceId === deviceId) &&
                        (locationId === undefined ||
                            link.locationId === locationId),
                )
                .map((link) => link.sensorId),
        );
        return all.filter((sensor) => inScope.has(sensor.id));
    }, [deviceId, locationId, sensorLinks, sensors.data]);

    const columns = useMemo<DataTableColumn<SensorRow>[]>(
        () => [
            {
                accessorFn: (sensor) => sensorText.nameOf(sensor.name),
                cell: ({ getValue }) => (
                    <PrimaryCell>{String(getValue())}</PrimaryCell>
                ),
                header: t('sensor'),
                id: 'name',
                meta: { isRowHeader: true },
                sortFn: sortByText(format),
            },
            {
                accessorKey: 'unit',
                cell: ({ row }) => (
                    <MutedCell>
                        {sensorText.unitOf(row.original.unit)}
                    </MutedCell>
                ),
                header: t('unit'),
            },
            {
                accessorKey: 'created_at',
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Day}
                        value={row.original.created_at}
                    />
                ),
                header: t('createdAt'),
                meta: { kind: DataTableColumnKind.Date },
            },
            rowActionsColumn<SensorRow>({
                actionsOf: (sensor) => [
                    editRowAction(() => setEditing(sensor)),
                    deleteRowAction({
                        description: t(
                            sensor.has_data
                                ? 'deleteBlocked'
                                : 'deleteDescription',
                        ),
                        isBlocked: sensor.has_data,
                        onDelete: () => del.mutate({ id: sensor.id }),
                        title: t('deleteTitle', {
                            name: sensorText.nameOf(sensor.name),
                        }),
                    }),
                ],
                isPendingOf: (sensor) =>
                    del.isPending && del.variables.id === sensor.id,
                labelOf: (sensor) => sensorText.nameOf(sensor.name),
            }),
        ],
        [del, format, sensorText, t],
    );

    const manageUnits = (
        <Button onClick={() => setUnitsOpen(true)} variant="outline">
            <Ruler />
            {t('manageUnits')}
        </Button>
    );

    return (
        <>
            <Dialog onOpenChange={setNewOpen} open={newOpen}>
                <NewItemAction label={t('new')}>{manageUnits}</NewItemAction>
                <LoadedContent noun={t('noun')} query={sensors}>
                    <LoadNotice
                        className="mb-3"
                        noun={hub('locations.noun')}
                        query={locations}
                    />
                    <LoadNotice
                        className="mb-3"
                        noun={hub('devices.noun')}
                        query={devices}
                    />
                    <LoadNotice
                        className="mb-3"
                        noun={t('mappingsNoun')}
                        query={mappings}
                    />
                    {!sensors.isPending &&
                    !scope.isActive &&
                    rows.length === 0 ? (
                        <EmptyState
                            description={t('emptyDescription')}
                            icon={Radio}
                            title={t('emptyTitle')}
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={rows}
                            emptyState={
                                <NoMatchesState icon={Radio} noun={t('noun')} />
                            }
                            filterPlaceholder={t('search')}
                            hasExternalFilters={scope.isActive}
                            headerActions={
                                <SensorHubScopeFilters
                                    controller={scope}
                                    counts={counts}
                                    devices={deviceRows}
                                    locations={locations.data ?? []}
                                />
                            }
                            initialSorting={[{ desc: false, id: 'name' }]}
                            isLoading={sensors.isPending}
                            onResetFilters={scope.reset}
                            rowId={(r) => String(r.id)}
                            skeletonRows={SKELETON_ROWS}
                        />
                    )}
                </LoadedContent>
                {newOpen && (
                    <SensorDialog
                        initial={null}
                        onClose={() => setNewOpen(false)}
                        onSubmit={(v) =>
                            create.mutate(v, {
                                onSuccess: () => setNewOpen(false),
                            })
                        }
                        pending={create.isPending}
                        units={unitOptions}
                        unitsQuery={units}
                    />
                )}
            </Dialog>

            <Dialog onOpenChange={setUnitsOpen} open={unitsOpen}>
                {unitsOpen && (
                    <UnitsManagerDialog
                        onClose={() => setUnitsOpen(false)}
                        units={unitOptions}
                        unitsInUse={unitsInUse}
                        unitsQuery={units}
                    />
                )}
            </Dialog>

            <Dialog
                onOpenChange={(o) => !o && setEditing(null)}
                open={editing !== null}
            >
                {editing && (
                    <SensorDialog
                        initial={editing}
                        onClose={() => setEditing(null)}
                        onSubmit={(v) =>
                            update.mutate(
                                { ...v, id: editing.id },
                                { onSuccess: () => setEditing(null) },
                            )
                        }
                        pending={update.isPending}
                        units={unitOptions}
                        unitsQuery={units}
                    />
                )}
            </Dialog>
        </>
    );
}

function RenameUnitDialog({
    onClose,
    onSubmit,
    pending,
    unit,
}: {
    onClose: () => void;
    onSubmit: (values: SensorUnitUpdateInput) => void;
    pending: boolean;
    unit: UnitRow;
}) {
    const t = useTranslations('sensorHub.units');
    const form = useForm<SensorUnitUpdateInput>({
        defaultValues: { id: unit.id, value: unit.value },
        resolver: zodResolver(sensorUnitUpdateSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel={t('save')}
            title={t('renameTitle')}
        >
            <FormTextField
                control={form.control}
                label={t('unit')}
                name="value"
            />
        </FormDialog>
    );
}

function SensorDialog({
    initial,
    onClose,
    onSubmit,
    pending,
    units,
    unitsQuery,
}: {
    initial: null | SensorRow;
    onClose: () => void;
    onSubmit: (v: SensorCreateInput) => void;
    pending: boolean;
    units: UnitRow[];
    unitsQuery: LoadedQuery;
}) {
    const t = useTranslations('sensorHub.sensors');
    const hub = useTranslations('sensorHub');
    const form = useForm<SensorCreateInput>({
        defaultValues: {
            name: initial?.name ?? '',
            unit: initial?.unit ?? '',
        },
        resolver: zodResolver(sensorCreateSchema),
    });
    const formId = useId();
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitDisabled={units.length === 0}
            submitLabel={t(initial ? 'save' : 'create')}
            title={t(initial ? 'editTitle' : 'new')}
        >
            <LoadNotice noun={hub('units.noun')} query={unitsQuery} />
            <FormTextField
                control={form.control}
                label={t('name')}
                name="name"
                placeholder={t('namePlaceholder')}
            />
            <Controller
                control={form.control}
                name="unit"
                render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-unit`}>
                            {t('unit')}
                        </FieldLabel>
                        <Select
                            onValueChange={field.onChange}
                            value={field.value}
                        >
                            <SelectTrigger
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-unit`}
                            >
                                <SelectValue placeholder={t('pickUnit')}>
                                    {
                                        units.find(
                                            (u) => u.value === field.value,
                                        )?.value
                                    }
                                </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                                {units.map((u) => (
                                    <SelectItem key={u.id} value={u.value}>
                                        {u.value}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
        </FormDialog>
    );
}

function UnitsManagerDialog({
    onClose,
    units,
    unitsInUse,
    unitsQuery,
}: {
    onClose: () => void;
    units: UnitRow[];
    unitsInUse: ReadonlyMap<string, number>;
    unitsQuery: LoadedQuery;
}) {
    const t = useTranslations('sensorHub.units');
    const api = useTRPC();
    const formId = useId();
    const queryClient = useQueryClient();
    const invalidate = async () => {
        await Promise.all([
            queryClient.invalidateQueries(api.sensorUnit.list.pathFilter()),
            queryClient.invalidateQueries(api.sensor.listAdmin.pathFilter()),
        ]);
    };
    const create = useMutation(
        api.sensorUnit.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('added'));
                await invalidate();
            },
        }),
    );
    const del = useMutation(
        api.sensorUnit.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('deleted'));
                await invalidate();
            },
        }),
    );
    const rename = useMutation(
        api.sensorUnit.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('renamed'));
                await invalidate();
            },
        }),
    );
    const deletionOf = ({ value }: UnitRow) => {
        const count = unitsInUse.get(value) ?? 0;
        return count === 0
            ? { description: t('deleteDescription') }
            : { description: t('deleteBlocked', { count }), isBlocked: true };
    };
    const [renaming, setRenaming] = useState<null | UnitRow>(null);
    const unitCreateForm = useForm<SensorUnitCreateInput>({
        defaultValues: { value: '' },
        resolver: zodResolver(sensorUnitCreateSchema),
    });
    const { isDirty: isUnitTyped } = useFormState({
        control: unitCreateForm.control,
    });
    const onAdd = unitCreateForm.handleSubmit((values) => {
        create.mutate(values, {
            onSuccess: () => unitCreateForm.reset({ value: '' }),
        });
    });

    return (
        <EditDialogContent
            isDirty={isUnitTyped}
            isSaving={create.isPending}
            onDiscard={onClose}
        >
            <DialogHeader>
                <DialogTitle>{t('title')}</DialogTitle>
            </DialogHeader>
            <form className="flex flex-col gap-3" noValidate onSubmit={onAdd}>
                <Controller
                    control={unitCreateForm.control}
                    name="value"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-value`}>
                                {t('new')}
                            </FieldLabel>
                            <div className="flex gap-2">
                                <Input
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-value`}
                                    placeholder={t('placeholder')}
                                    {...field}
                                />
                                <Button
                                    disabled={create.isPending}
                                    type="submit"
                                >
                                    <Plus className="size-4" />
                                    {t('add')}
                                </Button>
                            </div>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            </form>

            <div className="divide-y divide-line border-t border-line">
                <LoadNotice noun={t('noun')} query={unitsQuery} />
                {unitsQuery.data !== undefined && units.length === 0 && (
                    <EmptyState
                        description={t('emptyDescription')}
                        icon={Ruler}
                        size={EmptyStateSize.Compact}
                        title={t('emptyTitle')}
                    />
                )}
                {units.map((u) => (
                    <div
                        className="flex min-h-11 items-center justify-between gap-2"
                        key={u.id}
                    >
                        <span className="text-sm text-ink">{u.value}</span>
                        <RowActionsMenu
                            actions={[
                                {
                                    icon: Pencil,
                                    kind: RowActionKind.Select,
                                    label: t('rename'),
                                    onSelect: () => setRenaming(u),
                                },
                                deleteRowAction({
                                    ...deletionOf(u),
                                    onDelete: () => del.mutate({ id: u.id }),
                                    title: t('deleteTitle', { name: u.value }),
                                }),
                            ]}
                            isPending={
                                del.isPending && del.variables.id === u.id
                            }
                            label={u.value}
                        />
                    </div>
                ))}
            </div>

            <Dialog
                onOpenChange={(o) => !o && setRenaming(null)}
                open={renaming !== null}
            >
                {renaming && (
                    <RenameUnitDialog
                        onClose={() => setRenaming(null)}
                        onSubmit={(values) =>
                            rename.mutate(values, {
                                onSuccess: () => setRenaming(null),
                            })
                        }
                        pending={rename.isPending}
                        unit={renaming}
                    />
                )}
            </Dialog>

            <DialogFooter>
                <Button onClick={onClose} type="button" variant="outline">
                    {t('close')}
                </Button>
            </DialogFooter>
        </EditDialogContent>
    );
}
