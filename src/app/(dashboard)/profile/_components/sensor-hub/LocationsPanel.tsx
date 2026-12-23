'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { LoadedContent } from '~/app/(dashboard)/profile/_components/LoadedContent';
import {
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
} from '~/app/(dashboard)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import { FormNumberField, FormTextField } from '~/components/FormFields';
import { MissingValue } from '~/components/MissingValue';
import {
    deleteRowAction,
    editRowAction,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import {
    type LocationCreateInput,
    locationCreateSchema,
    locationUpdateSchema,
} from '~/lib/schemas/sensor-hub';
import { useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';

type EditLocationValues = {
    location_name: string;
    name: string;
};

type LocationRow = {
    created_at: Date;
    id: number;
    location_id: number;
    location_name: string;
    name: string;
};

const editLocationSchema = locationUpdateSchema.omit({ id: true });

export function LocationsPanel() {
    const api = useTRPC();
    const queryClient = useQueryClient();
    const locs = useQuery(api.location.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());
    const create = useMutation(
        api.location.create.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success('Location created.');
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
                toast.success('Location updated.');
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
                toast.success('Location deleted.');
                await queryClient.invalidateQueries(
                    api.location.listAdmin.pathFilter(),
                );
            },
        }),
    );

    const [newOpen, setNewOpen] = useState(false);
    const [editing, setEditing] = useState<LocationRow | null>(null);

    const rows = useMemo(() => locs.data ?? [], [locs.data]);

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

    const columns = useMemo<DataTableColumn<LocationRow>[]>(
        () => [
            {
                accessorKey: 'name',
                cell: ({ row }) => (
                    <PrimaryCell>{row.original.name}</PrimaryCell>
                ),
                header: 'Location',
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'location_id',
                cell: ({ row }) => (
                    <MutedCell>#{row.original.location_id}</MutedCell>
                ),
                header: 'ID',
            },
            {
                accessorKey: 'location_name',
                cell: ({ row }) => (
                    <MutedCell>{row.original.location_name}</MutedCell>
                ),
                header: 'Slug',
            },
            {
                accessorFn: (location) => deviceCounts.get(location.id) ?? 0,
                cell: ({ getValue }) =>
                    devices.data === undefined ? (
                        <MissingValue />
                    ) : (
                        <MutedCell>{String(getValue())}</MutedCell>
                    ),
                header: 'Devices',
                id: 'devices',
            },
            {
                accessorKey: 'created_at',
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Day}
                        value={row.original.created_at}
                    />
                ),
                header: 'Created',
            },
            rowActionsColumn<LocationRow>({
                actionsOf: (location) => [
                    editRowAction(() => setEditing(location)),
                    deleteRowAction({
                        description:
                            'Fails if devices or readings reference this location.',
                        onDelete: () => del.mutate({ id: location.id }),
                        title: `Delete “${location.name}”?`,
                    }),
                ],
                isPendingOf: (location) =>
                    del.isPending && del.variables.id === location.id,
                labelOf: (location) => location.name,
            }),
        ],
        [del, deviceCounts, devices.data],
    );

    return (
        <>
            <Dialog onOpenChange={setNewOpen} open={newOpen}>
                <NewItemAction noun="location" />
                <LoadedContent noun="locations" query={locs}>
                    {!locs.isLoading && rows.length === 0 ? (
                        <ProfileCollectionEmpty
                            description="Add a location to group readings by where they were captured."
                            icon={MapPin}
                            noun="locations"
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={rows}
                            emptyState={
                                <NoMatchesState
                                    icon={MapPin}
                                    noun="locations"
                                />
                            }
                            filterPlaceholder="Search locations…"
                            isFlat
                            isLoading={locs.isLoading}
                            rowId={(r) => String(r.id)}
                            showFilter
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
    const form = useForm<EditLocationValues>({
        defaultValues: {
            location_name: initial.location_name,
            name: initial.name,
        },
        resolver: zodResolver(editLocationSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel="Save"
            title="Edit location"
        >
            <FormTextField
                control={form.control}
                label="Display name"
                name="name"
            />
            <FormTextField
                control={form.control}
                label="Slug"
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
    const form = useForm<LocationCreateInput>({
        defaultValues: { location_id: 0, location_name: '', name: '' },
        resolver: zodResolver(locationCreateSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel="Create"
            title="New location"
        >
            <FormTextField
                control={form.control}
                label="Display name"
                name="name"
                placeholder="Living room"
            />
            <FormTextField
                control={form.control}
                label="Slug"
                name="location_name"
                placeholder="living-room"
            />
            <FormNumberField
                control={form.control}
                isInteger
                label="Public location ID"
                name="location_id"
            />
        </FormDialog>
    );
}
