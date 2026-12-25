'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import {
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import { FormNumberField, FormTextField } from '~/components/FormFields';
import { LoadedContent } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import {
    type LocationCreateInput,
    locationCreateSchema,
    locationUpdateSchema,
} from '~/lib/schemas/sensor-hub';
import { type RouterOutputs, useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';
import { useLocationNames } from './useHubNames';

type EditLocationValues = {
    location_name: string;
    name: string;
};

type LocationRow = RouterOutputs['location']['listAdmin'][number];

const SKELETON_ROWS = 7;

const editLocationSchema = locationUpdateSchema.omit({ id: true });

export function LocationsPanel() {
    const t = useTranslations('sensorHub.locations');
    const api = useTRPC();
    const queryClient = useQueryClient();
    const locs = useQuery(api.location.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const create = useMutation(
        api.location.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('created'));
                await queryClient.invalidateQueries(
                    api.location.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const update = useMutation(
        api.location.update.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('updated'));
                await queryClient.invalidateQueries(
                    api.location.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const del = useMutation(
        api.location.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success(t('deleted'));
                await queryClient.invalidateQueries(
                    api.location.listAdmin.pathFilter(),
                );
            },
        }),
    );

    const [newOpen, setNewOpen] = useState(false);
    const [editing, setEditing] = useState<LocationRow | null>(null);

    const rows = useMemo(() => locs.data ?? [], [locs.data]);

    const locationNames = useLocationNames(locs.data);
    const deviceRows = useMemo(() => devices.data ?? [], [devices.data]);
    const deviceCounts = useMemo(() => {
        const counts = new Map<number, number>();
        for (const device of deviceRows) {
            counts.set(
                device.location_id,
                (counts.get(device.location_id) ?? 0) + 1,
            );
        }
        return counts;
    }, [deviceRows]);

    const columns = useMemo<DataTableColumn<LocationRow>[]>(() => {
        const deletionOf = (location: LocationRow) => {
            const count = deviceCounts.get(location.id) ?? 0;
            if (count > 0) {
                return {
                    description: t('deleteBlockedByDevices', { count }),
                    isBlocked: true,
                };
            }
            return location.has_data
                ? { description: t('deleteBlockedByData'), isBlocked: true }
                : { description: t('deleteDescription') };
        };
        return [
            {
                accessorFn: (location) =>
                    locationNames.get(location.id) ?? location.name,
                cell: ({ getValue }) => (
                    <PrimaryCell>{String(getValue())}</PrimaryCell>
                ),
                header: t('location'),
                id: 'name',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (location) => deviceCounts.get(location.id) ?? 0,
                cell: ({ getValue }) =>
                    devices.data === undefined ? (
                        <MissingValue />
                    ) : (
                        <MutedCell>{String(getValue())}</MutedCell>
                    ),
                header: t('devices'),
                id: 'devices',
                meta: { kind: DataTableColumnKind.Number },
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
            rowActionsColumn<LocationRow>({
                actionsOf: (location) => [
                    editRowAction(() => setEditing(location)),
                    deleteRowAction({
                        ...deletionOf(location),
                        onDelete: () => del.mutate({ id: location.id }),
                        title: t('deleteTitle', { name: location.name }),
                    }),
                ],
                isPendingOf: (location) =>
                    del.isPending && del.variables.id === location.id,
                labelOf: (location) => location.name,
            }),
        ];
    }, [del, deviceCounts, devices.data, locationNames, t]);

    return (
        <>
            <Dialog onOpenChange={setNewOpen} open={newOpen}>
                <NewItemAction label={t('new')} />
                <LoadedContent noun={t('noun')} query={locs}>
                    {!locs.isPending && rows.length === 0 ? (
                        <ProfileCollectionEmpty
                            description={t('emptyDescription')}
                            icon={MapPin}
                            noun={t('noun')}
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={rows}
                            emptyState={
                                <NoMatchesState
                                    icon={MapPin}
                                    noun={t('noun')}
                                />
                            }
                            filterPlaceholder={t('search')}
                            initialSorting={[{ desc: false, id: 'name' }]}
                            isLoading={locs.isPending}
                            rowId={(r) => String(r.id)}
                            skeletonRows={SKELETON_ROWS}
                        />
                    )}
                </LoadedContent>
                {newOpen && (
                    <NewLocationDialog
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
                    <EditLocationDialog
                        initial={editing}
                        onClose={() => setEditing(null)}
                        onSubmit={(v) =>
                            update.mutate(
                                { ...v, id: editing.id },
                                { onSuccess: () => setEditing(null) },
                            )
                        }
                        pending={update.isPending}
                    />
                )}
            </Dialog>
        </>
    );
}

function EditLocationDialog({
    initial,
    onClose,
    onSubmit,
    pending,
}: {
    initial: LocationRow;
    onClose: () => void;
    onSubmit: (v: EditLocationValues) => void;
    pending: boolean;
}) {
    const t = useTranslations('sensorHub.locations');
    const form = useForm<EditLocationValues>({
        defaultValues: {
            location_name: initial.location_name,
            name: initial.name,
        },
        resolver: zodResolver(editLocationSchema),
    });
    return (
        <FormDialog
            description={t('publicIdOf', { id: String(initial.location_id) })}
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel={t('save')}
            title={t('editTitle')}
        >
            <FormTextField
                control={form.control}
                label={t('displayName')}
                name="name"
            />
            <FormTextField
                control={form.control}
                label={t('slug')}
                name="location_name"
            />
        </FormDialog>
    );
}

function NewLocationDialog({
    onClose,
    onSubmit,
    pending,
}: {
    onClose: () => void;
    onSubmit: (v: LocationCreateInput) => void;
    pending: boolean;
}) {
    const t = useTranslations('sensorHub.locations');
    const form = useForm<LocationCreateInput>({
        defaultValues: {
            location_id: NaN,
            location_name: '',
            name: '',
        },
        resolver: zodResolver(locationCreateSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel={t('create')}
            title={t('new')}
        >
            <FormTextField
                control={form.control}
                label={t('displayName')}
                name="name"
                placeholder={t('displayNamePlaceholder')}
            />
            <FormTextField
                control={form.control}
                label={t('slug')}
                name="location_name"
                placeholder={t('slugPlaceholder')}
            />
            <FormNumberField
                control={form.control}
                isInteger
                label={t('publicId')}
                name="location_id"
                placeholder="10001"
            />
        </FormDialog>
    );
}
