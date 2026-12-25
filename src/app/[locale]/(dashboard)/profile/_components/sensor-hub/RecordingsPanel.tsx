'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AudioLines, Download, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useId, useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { idSelectKey } from '~/app/[locale]/(dashboard)/profile/_components/idSelectKey';
import {
    MutedCell,
    PrimaryCell,
    ProfileCollectionEmpty,
    ProfileDateCell,
    ProfileDatePrecision,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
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
import { useLocaleFormat } from '~/lib/i18n/useText';
import { DurationFormat } from '~/lib/lifting/format';
import {
    type RecordingCreateAdminInput,
    recordingCreateAdminSchema,
    type RecordingRenameInput,
    recordingRenameSchema,
} from '~/lib/schemas/sensor-hub';
import { recordingTitle } from '~/lib/sensors/recordingTitle';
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
    const t = useTranslations('sensorHub');
    const format = useLocaleFormat();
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
                toast.success(t('recordings.deleted'));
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
                toast.success(t('recordings.created'));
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
                toast.success(t('recordings.renamed'));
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

    const titleOf = useCallback(
        (recording: RecordingRow) =>
            recordingTitle(
                format,
                recording,
                deviceMap.get(recording.device_id),
            ),
        [deviceMap, format],
    );
    const columns = useMemo<DataTableColumn<RecordingRow>[]>(
        () => [
            dataTableExpanderColumn<RecordingRow>(),
            {
                accessorFn: titleOf,
                cell: ({ row }) => (
                    <PrimaryCell>{titleOf(row.original)}</PrimaryCell>
                ),
                header: t('recordings.file'),
                id: 'file_name',
                meta: { isRowHeader: true },
            },
            {
                accessorFn: (row) =>
                    locMap.get(row.location_id) ??
                    t('scope.unknownLocation', { id: String(row.location_id) }),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: t('recordings.location'),
                id: 'location',
                sortFn: sortByText(format),
            },
            {
                accessorFn: (row) =>
                    deviceMap.get(row.device_id) ??
                    t('scope.unknownDevice', { id: String(row.device_id) }),
                cell: ({ getValue }) => (
                    <MutedCell>{String(getValue())}</MutedCell>
                ),
                header: t('recordings.device'),
                id: 'device',
                sortFn: sortByText(format),
            },
            {
                accessorKey: 'duration_seconds',
                cell: ({ row }) => (
                    <MutedCell>
                        {row.original.duration_seconds == null
                            ? '-'
                            : DurationFormat.seconds(
                                  format,
                                  row.original.duration_seconds,
                              )}
                    </MutedCell>
                ),
                header: t('recordings.duration'),
            },
            {
                accessorKey: 'created_at',
                cell: ({ row }) => (
                    <ProfileDateCell
                        precision={ProfileDatePrecision.Minute}
                        value={row.original.created_at}
                    />
                ),
                header: t('recordings.recordedAt'),
            },
            rowActionsColumn<RecordingRow>({
                actionsOf: (recording) => [
                    downloadRowAction({
                        fileName: recording.file_name,
                        href: apiRoutes.recording(recording.id),
                        icon: Download,
                        label: t('recordings.download'),
                    }),
                    {
                        icon: Pencil,
                        kind: RowActionKind.Select,
                        label: t('recordings.rename'),
                        onSelect: () => setRenaming(recording),
                    },
                    deleteRowAction({
                        description: t('recordings.deleteDescription'),
                        onDelete: () => del.mutate({ id: recording.id }),
                        title: t('recordings.deleteTitle', {
                            name: titleOf(recording),
                        }),
                    }),
                ],
                isPendingOf: (recording) =>
                    del.isPending && del.variables.id === recording.id,
                labelOf: titleOf,
            }),
        ],
        [del, deviceMap, format, locMap, t, titleOf],
    );

    return (
        <>
            <Dialog onOpenChange={setNewOpen} open={newOpen}>
                <NewItemAction label={t('recordings.new')} />
                <LoadedContent noun={t('recordings.noun')} query={recordings}>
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
                    {!recordings.isPending &&
                    !scope.isActive &&
                    rows.length === 0 ? (
                        <ProfileCollectionEmpty
                            description={t('recordings.emptyDescription')}
                            icon={AudioLines}
                            noun={t('recordings.noun')}
                        />
                    ) : (
                        <DataTable
                            columns={columns}
                            data={rows}
                            emptyState={
                                <NoMatchesState
                                    icon={AudioLines}
                                    noun={t('recordings.noun')}
                                />
                            }
                            filterPlaceholder={t('recordings.search')}
                            getRowCanExpand={() => true}
                            hasExternalFilters={scope.isActive}
                            headerActions={
                                <SensorHubScopeFilters
                                    controller={scope}
                                    devices={devices.data ?? []}
                                    locations={locations.data ?? []}
                                />
                            }
                            isLoading={recordings.isPending}
                            onResetFilters={scope.reset}
                            renderExpanded={(row) => (
                                <div className="py-3">
                                    <audio
                                        aria-label={titleOf(row.original)}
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
    const t = useTranslations('sensorHub.recordings');
    const hub = useTranslations('sensorHub');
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
            toast.error(t('onlyWav'));
            return;
        }
        if (file.size > MAX_AUDIO_BYTES) {
            toast.error(t('tooLarge'));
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
            toast.error(t('readFailed'));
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
            submitLabel={t('create')}
            title={t('new')}
        >
            <LoadNotice noun={hub('devices.noun')} query={devicesQuery} />
            <FormSelectField
                control={form.control}
                keyOf={idSelectKey}
                label={t('device')}
                name="deviceId"
                options={devices}
                placeholder={t('pickDevice')}
            />
            <Controller
                control={form.control}
                name="fileBase64"
                render={({ fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={`${formId}-fileBase64`}>
                            {t('wavFile')}
                        </FieldLabel>
                        <FilePicker
                            accept=".wav,audio/wav,audio/x-wav"
                            aria-invalid={fieldState.invalid}
                            fileName={
                                fileName && reading
                                    ? t('reading', { name: fileName })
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
    const t = useTranslations('sensorHub.recordings');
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
            submitLabel={t('save')}
            title={t('renameTitle')}
        >
            <FormTextField
                control={form.control}
                label={t('fileName')}
                name="file_name"
            />
        </FormDialog>
    );
}
