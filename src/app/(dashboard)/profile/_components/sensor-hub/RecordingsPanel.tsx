'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AudioLines, Download, Pencil } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { idSelectKey } from '~/app/(dashboard)/profile/_components/idSelectKey';
import {
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
} from '~/app/(dashboard)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import {
    FormSelectField,
    type FormSelectOption,
    FormTextField,
} from '~/components/FormFields';
import { ListLimitNote } from '~/components/ListLimitNote';
import {
    LoadedContent,
    type LoadedQuery,
    LoadNotice,
} from '~/components/LoadedContent';
import {
    deleteRowAction,
    downloadRowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import {
    DataTable,
    type DataTableColumn,
    dataTableExpanderColumn,
} from '~/components/ui/data-table';
import { Dialog } from '~/components/ui/dialog';
import { NoMatchesState } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { FilePicker } from '~/components/ui/file-picker';
import { DurationFormat } from '~/lib/lifting/format';
import {
    type RecordingCreateAdminInput,
    recordingCreateAdminSchema,
    type RecordingRenameInput,
    recordingRenameSchema,
} from '~/lib/schemas/sensor-hub';
import { apiRoutes } from '~/lib/site/routes';
import { useTRPC } from '~/trpc/react';

import { NewItemAction } from './NewItemAction';
import { SensorHubScopeFilters, useSensorHubScope } from './SensorHubScope';

const RECORDING_LIMIT = 200;
const MAX_AUDIO_BYTES = 10 * 1024 * 1024;

type RecordingRow = {
    created_at: Date;
    device_id: number;
    duration_seconds: null | number;
    file_name: string;
    id: number;
    location_id: number;
};

export function RecordingsPanel() {
    const api = useTRPC();
    const queryClient = useQueryClient();
    const locations = useQuery(api.location.listAdmin.queryOptions());
    const devices = useQuery(api.device.listAdmin.queryOptions());

    const scope = useSensorHubScope();

    const recordings = useQuery(
        api.recording.listAdmin.queryOptions({
            device_id: scope.scope.deviceId,
            limit: RECORDING_LIMIT,
            location_id: scope.scope.locationId,
        }),
    );

    const del = useMutation(
        api.recording.delete.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success('Recording deleted.');
                await queryClient.invalidateQueries(
                    api.recording.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const recordingCreateMutation = useMutation(
        api.recording.createAdmin.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success('Recording created.');
                await queryClient.invalidateQueries(
                    api.recording.listAdmin.pathFilter(),
                );
            },
        }),
    );
    const [newOpen, setNewOpen] = useState(false);
    const rename = useMutation(
        api.recording.rename.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async () => {
                toast.success('Recording renamed.');
                await queryClient.invalidateQueries(
                    api.recording.listAdmin.pathFilter(),
                );
            },
        }),
    );

    const [renaming, setRenaming] = useState<null | RecordingRow>(null);

    const rows = recordings.data ?? [];
    const deviceMap = useMemo(
        () => new Map(devices.data?.map((d) => [d.id, d.name])),
        [devices.data],
    );
    const locMap = useMemo(
        () => new Map(locations.data?.map((l) => [l.id, l.name])),
        [locations.data],
    );

    const columns = useMemo<DataTableColumn<RecordingRow>[]>(
        () => [
            dataTableExpanderColumn<RecordingRow>(),
            {
                accessorKey: 'file_name',
                cell: ({ row }) => (
                    <PrimaryCell>{row.original.file_name}</PrimaryCell>
                ),
                header: 'File',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) =>
                    locMap.get(row.location_id) ?? `loc#${row.location_id}`,
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: 'Location',
                id: 'location',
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
                accessorKey: 'duration_seconds',
                cell: ({ row }) => (
                    <MutedCell>
                        {row.original.duration_seconds == null
                            ? '-'
                            : DurationFormat.seconds(
                                  row.original.duration_seconds,
                              )}
                    </MutedCell>
                ),
                header: 'Duration',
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
            rowActionsColumn<RecordingRow>({
                actionsOf: (recording) => [
                    downloadRowAction({
                        fileName: recording.file_name,
                        href: apiRoutes.recording(recording.id),
                        icon: Download,
                        label: 'Download',
                    }),
                    {
                        icon: Pencil,
                        kind: RowActionKind.Select,
                        label: 'Rename',
                        onSelect: () => setRenaming(recording),
                    },
                    deleteRowAction({
                        description:
                            'The audio file is removed from the database.',
                        onDelete: () => del.mutate({ id: recording.id }),
                        title: `Delete “${recording.file_name}”?`,
                    }),
                ],
                isPendingOf: (recording) =>
                    del.isPending && del.variables.id === recording.id,
                labelOf: (recording) => recording.file_name,
            }),
        ],
        [del, deviceMap, locMap],
    );

    return (
        <>
            <Dialog onOpenChange={setNewOpen} open={newOpen}>
                <NewItemAction noun="recording" />
                <LoadedContent noun="recordings" query={recordings}>
                    <LoadNotice
                        className="mb-3"
                        noun="locations"
                        query={locations}
                    />
                    <LoadNotice
                        className="mb-3"
                        noun="devices"
                        query={devices}
                    />
                    {!recordings.isLoading &&
                    !scope.isActive &&
                    rows.length === 0 ? (
                        <ProfileCollectionEmpty
                            description="Recordings appear here as devices upload them."
                            icon={AudioLines}
                            noun="recordings"
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={rows}
                            emptyState={
                                <NoMatchesState
                                    icon={AudioLines}
                                    noun="recordings"
                                />
                            }
                            filterPlaceholder="Search recordings…"
                            getRowCanExpand={() => true}
                            hasExternalFilters={scope.isActive}
                            headerActions={
                                <SensorHubScopeFilters
                                    controller={scope}
                                    devices={devices.data ?? []}
                                    locations={locations.data ?? []}
                                />
                            }
                            isFlat
                            isLoading={recordings.isLoading}
                            onResetFilters={scope.reset}
                            renderExpanded={(row) => (
                                <div className="py-3">
                                    <audio
                                        aria-label={row.original.file_name}
                                        className="w-full"
                                        controls
                                        preload="none"
                                        src={apiRoutes.recording(
                                            row.original.id,
                                        )}
                                    >
                                        <track kind="captions" />
                                    </audio>
                                </div>
                            )}
                            rowId={(r) => String(r.id)}
                            showFilter
                        />
                    )}
                    <ListLimitNote
                        className="mt-3"
                        count={rows.length}
                        limit={RECORDING_LIMIT}
                        noun="recordings"
                    />
                </LoadedContent>
                {newOpen && (
                    <NewRecordingDialog
                        devices={(devices.data ?? []).map((d) => ({
                            label: d.name,
                            value: d.id,
                        }))}
                        devicesQuery={devices}
                        onClose={() => setNewOpen(false)}
                        onSubmit={(v) =>
                            recordingCreateMutation.mutate(v, {
                                onSuccess: () => setNewOpen(false),
                            })
                        }
                        pending={recordingCreateMutation.isPending}
                    />
                )}
            </Dialog>

            <Dialog
                onOpenChange={(o) => !o && setRenaming(null)}
                open={renaming !== null}
            >
                {renaming && (
                    <RenameDialog
                        initial={renaming}
                        onClose={() => setRenaming(null)}
                        onSubmit={(v) =>
                            rename.mutate(v, {
                                onSuccess: () => setRenaming(null),
                            })
                        }
                        pending={rename.isPending}
                    />
                )}
            </Dialog>
        </>
    );
}

function NewRecordingDialog({
    devices,
    devicesQuery,
    onClose,
    onSubmit,
    pending,
}: {
    devices: FormSelectOption<number>[];
    devicesQuery: LoadedQuery;
    onClose: () => void;
    onSubmit: (v: RecordingCreateAdminInput) => void;
    pending: boolean;
}) {
    const [reading, setReading] = useState(false);

    const form = useForm<RecordingCreateAdminInput>({
        defaultValues: { deviceId: 0, fileBase64: '', fileName: '' },
        resolver: zodResolver(recordingCreateAdminSchema),
    });
    const formId = useId();

    const handleFile = (file: File) => {
        const isWav =
            file.type === 'audio/wav' ||
            file.type === 'audio/x-wav' ||
            file.name.toLowerCase().endsWith('.wav');
        if (!isWav) {
            toast.error('Only .wav files are accepted.');
            return;
        }
        if (file.size > MAX_AUDIO_BYTES) {
            toast.error('Audio file too large (max 10 MB).');
            return;
        }
        setReading(true);
        form.setValue('fileName', file.name, {
            shouldDirty: true,
            shouldValidate: true,
        });
        const fileReader = new FileReader();
        fileReader.addEventListener('load', () => {
            const dataUrl =
                typeof fileReader.result === 'string' ? fileReader.result : '';
            const comma = dataUrl.indexOf(',');
            form.setValue(
                'fileBase64',
                comma === -1 ? '' : dataUrl.slice(comma + 1),
                { shouldDirty: true, shouldValidate: true },
            );
            setReading(false);
        });
        fileReader.addEventListener('error', () => {
            toast.error('Failed to read audio file.');
            setReading(false);
        });
        fileReader.readAsDataURL(file);
    };

    const fileName = useWatch({ control: form.control, name: 'fileName' });

    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitDisabled={reading}
            submitLabel="Create"
            title="New recording"
        >
            <LoadNotice noun="devices" query={devicesQuery} />
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label="Device"
                name="deviceId"
                options={devices}
                placeholder="Pick a device"
            />
            <Controller
                control={form.control}
                name="fileBase64"
                render={({ fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-fileBase64`}>
                            WAV file (max 10 MB)
                        </FieldLabel>
                        <FilePicker
                            accept=".wav,audio/wav,audio/x-wav"
                            aria-invalid={fieldState.invalid}
                            fileName={
                                fileName && reading
                                    ? `Reading ${fileName}…`
                                    : fileName || null
                            }
                            id={`${formId}-fileBase64`}
                            onFile={handleFile}
                        />
                        <FieldError errors={[fieldState.error]} />
                    </Field>
                )}
            />
        </FormDialog>
    );
}

function RenameDialog({
    initial,
    onClose,
    onSubmit,
    pending,
}: {
    initial: RecordingRow;
    onClose: () => void;
    onSubmit: (v: RecordingRenameInput) => void;
    pending: boolean;
}) {
    const form = useForm<RecordingRenameInput>({
        defaultValues: { file_name: initial.file_name, id: initial.id },
        resolver: zodResolver(recordingRenameSchema),
    });
    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={onSubmit}
            pending={pending}
            submitLabel="Save"
            title="Rename recording"
        >
            <FormTextField
                control={form.control}
                label="File name"
                name="file_name"
            />
        </FormDialog>
    );
}
