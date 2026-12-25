'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Cpu, Key, Radio, ShieldOff, Sliders } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { idSelectKey } from '~/app/[locale]/(dashboard)/profile/_components/idSelectKey';
import {
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import {
    FormNumberField,
    FormSelectField,
    FormTextField,
} from '~/components/FormFields';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { RelativeTime } from '~/components/RelativeTime';
import {
    deleteRowAction,
    editRowAction,
    type RowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { CheckboxCard } from '~/components/ToggleCard';
import { Button } from '~/components/ui/button';
import { ConfirmTone } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    DataTableCardPriority,
    type DataTableColumn,
    DataTableColumnKind,
    DataTableFilterFunction,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import {
    EmptyState,
    EmptyStateSize,
    NoMatchesState,
} from '~/components/ui/empty-state';
import { FieldRow } from '~/components/ui/field';
import { Skeleton } from '~/components/ui/skeleton';
import { type MessageKey } from '~/lib/i18n/Translator';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import {
    type DeviceCreateInput,
    deviceCreateSchema,
} from '~/lib/schemas/sensor-hub';
import { DeviceSignal } from '~/lib/sensors/DeviceSignal';
import { useSensorText } from '~/lib/sensors/useSensorText';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';
import { useDeviceNames, useLocationNames } from './useHubNames';

type DeviceRow = RouterOutputs['device']['listAdmin'][number];

type LocationOption = { id: number; name: string };

const SENSOR_SKELETON_CARDS = 4;

const LOUDNESS_UNIT = 'dB';
const SKELETON_ROWS = 7;

const SIGNAL_TONE: Readonly<Record<DeviceSignal, StatusBadgeTone>> = {
    [DeviceSignal.Never]: StatusBadgeTone.Neutral,
    [DeviceSignal.Offline]: StatusBadgeTone.Failed,
    [DeviceSignal.Online]: StatusBadgeTone.Quiet,
};

const DeviceColumn = {
    Location: 'location',
} as const;

export function DevicesPanel() {
    const t = useTranslations('sensorHub');
    const format = useLocaleFormat();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const locations = useQuery(api.location.listAdmin.queryOptions());
    const create = useMutation(
        api.device.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('devices.created'));
                await queryClient.invalidateQueries(
                    api.device.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const update = useMutation(
        api.device.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('devices.updated'));
                await queryClient.invalidateQueries(
                    api.device.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const del = useMutation(
        api.device.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('devices.deleted'));
                await queryClient.invalidateQueries(
                    api.device.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const issue = useMutation(
        api.device.issueToken.mutationOptions({
            gcTime: 0,
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                await queryClient.invalidateQueries(
                    api.device.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const revoke = useMutation(
        api.device.revokeToken.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('devices.tokenRevoked'));
                await queryClient.invalidateQueries(
                    api.device.listAdmin.pathFilter(),
                );
            },
        }),
    );

    const [newOpen, setNewOpen] = useState(false);
    const [editing, setEditing] = useState<DeviceRow | null>(null);
    const forgetToken = () => {
        setIssuedToken(null);
        issue.reset();
    };
    const [managingSensorsFor, setManagingSensorsFor] = useState<null | number>(
        null,
    );
    const [issuedToken, setIssuedToken] = useState<null | {
        deviceName: string;
        token: string;
    }>(null);

    const allRows = useMemo(() => devices.data ?? [], [devices.data]);
    const locOptions = useMemo(() => locations.data ?? [], [locations.data]);
    const deviceNames = useDeviceNames(devices.data);
    const locationNames = useLocationNames(locations.data);

    const columns = useMemo<DataTableColumn<DeviceRow>[]>(
        () => [
            {
                accessorFn: (row) => deviceNames.get(row.id) ?? row.name,
                cell: ({ getValue }) => (
                    <PrimaryCell>{String(getValue())}</PrimaryCell>
                ),
                header: t('devices.device'),
                id: 'name',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) =>
                    locationNames.get(row.location_id) ??
                    t('scope.unknownLocation', { id: String(row.location_id) }),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('devices.location'),
                id: DeviceColumn.Location,
                meta: { cardPriority: DataTableCardPriority.Main },
                sortFn: sortByText(format),
            },
            {
                accessorFn: (device) => t(`devices.signals.${device.signal}`),
                cell: ({ getValue, row }) => (
                    <StatusBadge tone={SIGNAL_TONE[row.original.signal]}>
                        {String(getValue())}
                    </StatusBadge>
                ),
                header: t('devices.status'),
                id: 'signal',
                meta: { cardPriority: DataTableCardPriority.Main },
                sortFn: sortByText(format),
            },
            {
                accessorKey: 'last_sent_at',
                cell: ({ row }) =>
                    row.original.last_sent_at === null ? (
                        <MissingValue />
                    ) : (
                        <RelativeTime
                            className="text-muted-foreground tabular-nums"
                            value={row.original.last_sent_at}
                        />
                    ),
                header: t('devices.lastSent'),
                meta: {
                    cardPriority: DataTableCardPriority.Main,
                    kind: DataTableColumnKind.Date,
                },
            },
            {
                accessorKey: 'loudness_threshold',
                cell: ({ row }) => (
                    <MutedCell>
                        {format.withUnit(
                            format.number(row.original.loudness_threshold),
                            LOUDNESS_UNIT,
                        )}
                    </MutedCell>
                ),
                header: t('devices.loudnessThreshold'),
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorKey: 'register_interval',
                cell: ({ row }) => (
                    <MutedCell>
                        {DurationFormat.seconds(
                            format,
                            row.original.register_interval,
                        )}
                    </MutedCell>
                ),
                header: t('devices.interval'),
                meta: { kind: DataTableColumnKind.Number },
            },
            {
                accessorFn: (device) =>
                    t(`devices.tokenStatus.${tokenStatusOf(device)}`),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: t('devices.token'),
                id: 'token',
                sortFn: sortByText(format),
            },
            rowActionsColumn<DeviceRow>({
                actionsOf: (device) => [
                    {
                        confirm: device.has_token
                            ? {
                                  confirmLabel: t('devices.rotateToken'),
                                  description: t(
                                      'devices.rotateTokenDescription',
                                  ),
                                  title: t('devices.rotateTokenTitle', {
                                      name: device.name,
                                  }),
                                  tone: ConfirmTone.Default,
                              }
                            : undefined,
                        icon: Key,
                        isDisabled:
                            issue.isPending && issue.variables.id === device.id,
                        kind: RowActionKind.Select,
                        label: t(
                            device.has_token
                                ? 'devices.rotateToken'
                                : 'devices.issueToken',
                        ),
                        onSelect: () =>
                            issue.mutate(
                                { id: device.id },
                                {
                                    onSuccess: ({ token }) =>
                                        setIssuedToken({
                                            deviceName: device.name,
                                            token,
                                        }),
                                },
                            ),
                    },
                    ...(device.has_token && !device.token_revoked_at
                        ? [
                              {
                                  confirm: {
                                      confirmLabel: t('devices.revokeToken'),
                                      description: t(
                                          'devices.revokeTokenDescription',
                                      ),
                                      title: t('devices.revokeTokenTitle', {
                                          name: device.name,
                                      }),
                                  },
                                  icon: ShieldOff,
                                  isDestructive: true,
                                  isDisabled: revoke.isPending,
                                  kind: RowActionKind.Select,
                                  label: t('devices.revokeToken'),
                                  onSelect: () =>
                                      revoke.mutate({ id: device.id }),
                              } satisfies RowAction,
                          ]
                        : []),
                    {
                        icon: Sliders,
                        kind: RowActionKind.Select,
                        label: t('devices.manageSensors'),
                        onSelect: () => setManagingSensorsFor(device.id),
                    },
                    editRowAction(() => setEditing(device)),
                    deleteRowAction({
                        description: t(
                            device.last_sent_at === null
                                ? 'devices.deleteDescription'
                                : 'devices.deleteBlocked',
                        ),
                        isBlocked: device.last_sent_at !== null,
                        onDelete: () => del.mutate({ id: device.id }),
                        title: t('devices.deleteTitle', { name: device.name }),
                    }),
                ],
                isPendingOf: (device) =>
                    del.isPending && del.variables.id === device.id,
                labelOf: (device) => device.name,
            }),
        ],
        [del, deviceNames, format, issue, locationNames, revoke, t],
    );

    return (
        <>
            <Dialog onOpenChange={setNewOpen} open={newOpen}>
                <NewItemAction label={t('devices.new')} />
                <LoadedContent noun={t('devices.noun')} query={devices}>
                    <LoadNotice
                        className="mb-3"
                        noun={t('locations.noun')}
                        query={locations}
                    />
                    {!devices.isPending && allRows.length === 0 ? (
                        <ProfileCollectionEmpty
                            description={t('devices.emptyDescription')}
                            icon={Cpu}
                            noun={t('devices.noun')}
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={allRows}
                            emptyState={
                                <NoMatchesState
                                    icon={Cpu}
                                    noun={t('devices.noun')}
                                />
                            }
                            filterPlaceholder={t('devices.search')}
                            headerActions={(table) => (
                                <DataTableFacetSelect
                                    column={table.getColumn(
                                        DeviceColumn.Location,
                                    )}
                                    label={t('devices.location')}
                                    placeholder={t('scope.allLocations')}
                                />
                            )}
                            initialSorting={[{ desc: false, id: 'name' }]}
                            isLoading={devices.isPending}
                            rowId={(r) => String(r.id)}
                            skeletonRows={SKELETON_ROWS}
                        />
                    )}
                </LoadedContent>
                {newOpen && (
                    <DeviceDialog
                        initial={null}
                        locationNames={locationNames}
                        locations={locOptions}
                        locationsQuery={locations}
                        onClose={() => setNewOpen(false)}
                        onSubmit={(v) =>
                            create.mutate(v, {
                                onSuccess: () => setNewOpen(false),
                            })
                        }
                        pending={create.isPending}
                    />
                )}
            </Dialog>

            <Dialog
                onOpenChange={(o) => !o && setEditing(null)}
                open={editing !== null}
            >
                {editing && (
                    <DeviceDialog
                        initial={editing}
                        locationNames={locationNames}
                        locations={locOptions}
                        locationsQuery={locations}
                        onClose={() => setEditing(null)}
                        onSubmit={(v) =>
                            update.mutate(
                                {
                                    id: editing.id,
                                    location_id: v.location_id,
                                    loudness_threshold: v.loudness_threshold,
                                    name: v.name,
                                    register_interval: v.register_interval,
                                },
                                { onSuccess: () => setEditing(null) },
                            )
                        }
                        pending={update.isPending}
                    />
                )}
            </Dialog>

            <Dialog
                onOpenChange={(o) => !o && setManagingSensorsFor(null)}
                open={managingSensorsFor !== null}
            >
                {managingSensorsFor !== null && (
                    <ManageSensorsDialog
                        deviceId={managingSensorsFor}
                        onClose={() => setManagingSensorsFor(null)}
                    />
                )}
            </Dialog>

            <Dialog
                onOpenChange={(o) => !o && forgetToken()}
                open={issuedToken !== null}
            >
                {issuedToken && (
                    <IssuedTokenDialog
                        deviceName={issuedToken.deviceName}
                        onClose={forgetToken}
                        token={issuedToken.token}
                    />
                )}
            </Dialog>
        </>
    );
}

function DeviceDialog({
    initial,
    locationNames,
    locations,
    locationsQuery,
    onClose,
    onSubmit,
    pending,
}: {
    initial: DeviceRow | null;
    locationNames: ReadonlyMap<number, string>;
    locations: readonly LocationOption[];
    locationsQuery: LoadedQuery;
    onClose: () => void;
    onSubmit: (v: DeviceCreateInput) => void;
    pending: boolean;
}) {
    const t = useTranslations('sensorHub.devices');
    const hub = useTranslations('sensorHub');
    const form = useForm<DeviceCreateInput>({
        defaultValues: {
            device_id: initial?.device_id ?? NaN,
            location_id: initial?.location_id ?? 0,
            loudness_threshold: initial?.loudness_threshold ?? NaN,
            name: initial?.name ?? '',
            register_interval: initial?.register_interval ?? NaN,
        },
        resolver: zodResolver(deviceCreateSchema),
    });
    return (
        <FormDialog
            description={
                initial === null
                    ? undefined
                    : t('publicIdOf', { id: String(initial.device_id) })
            }
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel={t(initial ? 'save' : 'create')}
            title={t(initial ? 'editTitle' : 'new')}
        >
            <FormTextField
                control={form.control}
                label={t('name')}
                name="name"
            />
            {initial === null && (
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('publicId')}
                    name="device_id"
                    placeholder="20001"
                />
            )}
            <LoadNotice noun={hub('locations.noun')} query={locationsQuery} />
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label={t('location')}
                name="location_id"
                options={locations.map(({ id, name }) => ({
                    label: locationNames.get(id) ?? name,
                    value: id,
                }))}
                placeholder={t('pickLocation')}
            />
            <FieldRow isPairedOnPhone>
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('loudnessField')}
                    name="loudness_threshold"
                    placeholder="70"
                />
                <FormNumberField
                    control={form.control}
                    isInteger
                    label={t('intervalField')}
                    name="register_interval"
                    placeholder="60"
                />
            </FieldRow>
        </FormDialog>
    );
}

function IssuedTokenDialog({
    deviceName,
    onClose,
    token,
}: {
    deviceName: string;
    onClose: () => void;
    token: string;
}) {
    const t = useTranslations('sensorHub.devices');
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(token);
            toast.success(t('tokenCopied'));
        } catch {
            toast.error(t('tokenCopyFailed'));
        }
    };
    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>
                    {t('tokenTitle', { name: deviceName })}
                </DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-3">
                <p className="m-0 text-sm text-ink-muted">
                    {t('tokenDescription')}
                </p>
                <code className="block rounded-md border border-border bg-muted/40 p-3 font-mono text-xs break-all">
                    {token}
                </code>
            </div>
            <DialogFooter>
                <Button onClick={copy} type="button" variant="outline">
                    <Copy /> {t('copy')}
                </Button>
                <Button onClick={onClose} type="button">
                    {t('tokenSaved')}
                </Button>
            </DialogFooter>
        </DialogContent>
    );
}

function ManageSensorsDialog({
    deviceId,
    onClose,
}: {
    deviceId: number;
    onClose: () => void;
}) {
    const t = useTranslations('sensorHub.devices');
    const hub = useTranslations('sensorHub');
    const sensorText = useSensorText();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const allSensors = useQuery(api.sensor.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const device = devices.data?.find((d) => d.id === deviceId);
    const deviceQuery = useQuery(
        api.device.getDevice.queryOptions(
            { device_id: device?.device_id ?? 0 },
            { enabled: !!device },
        ),
    );

    const [selected, setSelected] = useState<null | Set<number>>(null);
    useEffect(() => {
        if (
            deviceQuery.data &&
            'data' in deviceQuery.data &&
            deviceQuery.data.data
        ) {
            setSelected(new Set(deviceQuery.data.data.sensors));
        }
    }, [deviceQuery.data]);

    const save = useMutation(
        api.sensor.setDeviceSensors.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('sensorsUpdated'));
                await Promise.all([
                    queryClient.invalidateQueries(
                        api.device.getDevice.pathFilter(),
                    ),
                    queryClient.invalidateQueries(
                        api.sensor.listDeviceMappings.pathFilter(),
                    ),
                ]);
                onClose();
            },
        }),
    );

    const toggle = (id: number) => {
        setSelected((previous) => {
            if (previous === null) return null;
            const next = new Set(previous);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>
                    {t('sensorsFor', {
                        name:
                            device?.name ??
                            t('unknown', { id: String(deviceId) }),
                    })}
                </DialogTitle>
            </DialogHeader>
            <LoadNotice noun={hub('sensors.noun')} query={allSensors} />
            <LoadNotice noun={t('noun')} query={devices} />
            <LoadNotice noun={t('ownSensorsNoun')} query={deviceQuery} />
            <div className="grid gap-2 md:grid-cols-2">
                {(allSensors.data ?? []).map((s) => (
                    <CheckboxCard
                        checked={selected?.has(s.id) ?? false}
                        description={sensorText.unitOf(s.unit)}
                        disabled={selected === null}
                        id={`sensor-${s.id}`}
                        key={s.id}
                        label={sensorText.nameOf(s.name)}
                        onCheckedChange={() => toggle(s.id)}
                    />
                ))}
                {allSensors.isPending &&
                    Array.from(
                        { length: SENSOR_SKELETON_CARDS },
                        (_, index) => (
                            <Skeleton
                                className="h-14 w-full rounded-lg"
                                key={index}
                            />
                        ),
                    )}
                {allSensors.data?.length === 0 && (
                    <EmptyState
                        className="md:col-span-2"
                        description={t('noSensorsDescription')}
                        icon={Radio}
                        size={EmptyStateSize.Compact}
                        title={t('noSensorsTitle')}
                    />
                )}
            </div>
            <DialogFooter>
                <Button onClick={onClose} type="button" variant="outline">
                    {t('cancel')}
                </Button>
                <Button
                    disabled={save.isPending || selected === null}
                    onClick={() =>
                        selected !== null &&
                        save.mutate({
                            deviceId,
                            sensorIds: [...selected],
                        })
                    }
                >
                    {t('save')}
                </Button>
            </DialogFooter>
        </DialogContent>
    );
}

function tokenStatusOf(
    device: DeviceRow,
): MessageKey<'sensorHub.devices.tokenStatus'> {
    if (device.token_revoked_at) return 'revoked';
    return device.has_token && device.token_created_at ? 'active' : 'none';
}
