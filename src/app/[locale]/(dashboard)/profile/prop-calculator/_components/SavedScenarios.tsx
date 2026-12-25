'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bookmark, RotateCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
    useEffect,
    useEffectEvent,
    useId,
    useState,
    useSyncExternalStore,
} from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { PanelSubheading } from '~/components/PanelSubheading';
import { RetryFailedLoads } from '~/components/RetryFailedLoads';
import {
    deleteRowAction,
    RowActionKind,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { Field, FieldError } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '~/components/ui/popover';
import { Skeleton } from '~/components/ui/skeleton';
import { useSession } from '~/lib/auth/client';
import { errorMessage } from '~/lib/errorMessage';
import { useErrorText, useText } from '~/lib/i18n/useText';
import { formNameSchema } from '~/lib/schemas/formText';
import { MAX_SCENARIO_NAME_LENGTH } from '~/lib/schemas/propAccounts';
import { cn } from '~/lib/utilities';
import { useTRPC } from '~/trpc/react';

import { type ScenarioImportOutcome } from './savedScenarioSync';
import {
    type AccountScenarioRecord,
    accountScenarioRecords,
    clearAccountScenarios,
    importLocalScenarios,
    isScenarioImportDone,
    scenarioImportNotice,
    ScenarioImportRuns,
    ScenarioImportStatus,
    scenarioRemovalNotice,
    ScenarioStore,
    scenarioStoreFor,
    validateAccountScenario,
} from './savedScenarioSync';
import {
    isScenarioOf,
    scenarioQueryOf,
    type ScenarioTool,
} from './scenarioTool';
import {
    loadScenarios,
    persistScenarios,
    type SavedScenarioRecord,
} from './urlState';

const savedScenarioFormSchema = z.object({
    name: formNameSchema(MAX_SCENARIO_NAME_LENGTH),
});

const SCENARIO_SKELETON_ROWS = ['first', 'second', 'third'] as const;

const scenarioImportRuns = new ScenarioImportRuns();

const subscribeToImportRuns = (listener: () => void) =>
    scenarioImportRuns.subscribe(listener);

interface ClearAllButtonProperties {
    busy: boolean;
    confirmation: string;
    onClearAll: () => void;
}

interface SavedScenariosProperties {
    onLoad: (record: SavedScenarioRecord) => void;
    query: string;
    tool?: ScenarioTool;
}

interface ScenarioPanelProperties<TRecord extends SavedScenarioRecord> {
    busy: boolean;
    clearAllConfirmation: string;
    heading: string;
    loadError: null | string;
    onClearAll: () => void;
    onDelete: (record: TRecord) => void;
    onLoad: (record: TRecord) => void;
    onReplace: (record: TRecord) => void;
    onSave: (name: string) => Promise<null | string>;
    scenarios: null | readonly TRecord[];
}

interface ScenarioStoreErrorProperties {
    message: string;
    onRetry: () => void;
}

interface ScenarioStoreProperties {
    onLoad: (record: SavedScenarioRecord) => void;
    query: string;
    tool: ScenarioTool;
}

export default function SavedScenarios({
    onLoad,
    query,
    tool = null,
}: SavedScenariosProperties) {
    const t = useTranslations('propTools.savedScenarios');
    const [open, setOpen] = useState(false);

    const handleLoad = (record: SavedScenarioRecord) => {
        onLoad(record);
        setOpen(false);
    };

    return (
        <Popover onOpenChange={setOpen} open={open}>
            <PopoverTrigger asChild>
                <Button size="sm" variant="outline">
                    <Bookmark />
                    {t('title')}
                </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-80">
                <ScenarioStores
                    onLoad={handleLoad}
                    query={scenarioQueryOf(query, tool)}
                    tool={tool}
                />
            </PopoverContent>
        </Popover>
    );
}

function AccountScenarios({
    onLoad,
    query,
    tool,
    userId,
}: ScenarioStoreProperties & { userId: string }) {
    const toolsText = useText('propTools');
    const { t } = toolsText;
    const api = useTRPC();
    const queryClient = useQueryClient();
    const listQuery = useQuery(
        api.propAccounts.scenario.list.queryOptions(undefined, {
            refetchOnMount: true,
        }),
    );
    const { isPending: isSaving, mutateAsync: saveScenario } = useMutation(
        api.propAccounts.scenario.save.mutationOptions(),
    );
    const { isPending: isRemoving, mutateAsync: removeScenario } = useMutation(
        api.propAccounts.scenario.remove.mutationOptions(),
    );
    const { isPending: isImportingMany, mutateAsync: importScenarios } =
        useMutation(api.propAccounts.scenario.importMany.mutationOptions());
    const { isPending: isClearing, mutateAsync: removeAllScenarios } =
        useMutation(api.propAccounts.scenario.removeAll.mutationOptions());
    const isImporting = useSyncExternalStore(
        subscribeToImportRuns,
        () => scenarioImportRuns.isRunning(userId),
        () => false,
    );
    const serverRows = listQuery.data;

    const reportImport = useEffectEvent((outcome: ScenarioImportOutcome) => {
        const notice = scenarioImportNotice(toolsText, outcome);
        if (notice === null) return;
        if (outcome.status === ScenarioImportStatus.Failed) {
            toast.error(notice);
        } else {
            toast.success(notice);
        }
    });
    const reportImportError = useEffectEvent((error: unknown) => {
        toast.error(
            t('savedScenarios.importError', { error: errorMessage(error) }),
        );
    });
    useEffect(() => {
        if (isScenarioImportDone(userId)) return;
        void scenarioImportRuns.run(userId, async () => {
            try {
                const server = await queryClient.query(
                    api.propAccounts.scenario.list.queryOptions(undefined, {
                        staleTime: 0,
                    }),
                );
                const outcome = await importLocalScenarios({
                    importMany: importScenarios,
                    local: loadScenarios(),
                    server,
                    userId,
                });
                reportImport(outcome);
                await queryClient.invalidateQueries(
                    api.propAccounts.scenario.list.pathFilter(),
                );
            } catch (error) {
                reportImportError(error);
            }
        });
    }, [api, importScenarios, queryClient, userId]);

    const refresh = () =>
        queryClient.invalidateQueries(
            api.propAccounts.scenario.list.pathFilter(),
        );

    const records =
        serverRows === undefined
            ? null
            : accountScenarioRecords(serverRows, userId);
    const writeError = useErrorText();

    const handleSave = async (name: string) => {
        if (isTakenByOtherTool(records ?? [], name, tool)) {
            return t('savedScenarios.nameTaken');
        }
        const validation = validateAccountScenario(name, query);
        if (!validation.ok) return validation.error;
        try {
            await saveScenario(validation.scenario);
        } catch (error) {
            return errorMessage(error);
        }
        await refresh();
        return null;
    };

    const handleReplace = async (record: AccountScenarioRecord) => {
        const validation = validateAccountScenario(record.name, query);
        if (!validation.ok) {
            toast.error(writeError(validation.error));
            return;
        }
        try {
            await saveScenario(validation.scenario);
        } catch (error) {
            toast.error(errorMessage(error));
        }
        await refresh();
    };

    const handleDelete = async (record: AccountScenarioRecord) => {
        try {
            await removeScenario({ id: record.id });
        } catch (error) {
            toast.error(errorMessage(error));
        }
        await refresh();
    };

    const handleClearAll = async (
        records: readonly AccountScenarioRecord[],
    ) => {
        const outcome = await clearAccountScenarios(records.length, () =>
            removeAllScenarios(),
        );
        const notice = scenarioRemovalNotice(toolsText, outcome);
        if (notice !== null) toast.error(notice);
        await refresh();
    };

    const scenarios =
        records?.filter((record) => isScenarioOf(record, tool)) ?? null;

    return (
        <ScenarioPanel
            busy={
                isImporting ||
                isImportingMany ||
                isSaving ||
                isRemoving ||
                isClearing
            }
            clearAllConfirmation={t('savedScenarios.clearWarning')}
            heading={t('savedScenarios.accountHeading')}
            loadError={
                listQuery.isError
                    ? t(
                          listQuery.data === undefined
                              ? 'savedScenarios.loadFailed'
                              : 'savedScenarios.refreshFailed',
                          { error: listQuery.error.message },
                      )
                    : null
            }
            onClearAll={() => void handleClearAll(records ?? [])}
            onDelete={(record) => void handleDelete(record)}
            onLoad={onLoad}
            onReplace={(record) => void handleReplace(record)}
            onSave={handleSave}
            scenarios={scenarios}
        />
    );
}

function ClearAllButton({
    busy,
    confirmation,
    onClearAll,
}: ClearAllButtonProperties) {
    const t = useTranslations('propTools.savedScenarios');
    const button = (
        <Button
            className="self-start"
            disabled={busy}
            size="sm"
            type="button"
            variant="destructive"
        >
            {t('clearAll')}
        </Button>
    );
    return (
        <ConfirmDialog
            confirmLabel={t('clearAll')}
            description={confirmation}
            onConfirm={onClearAll}
            title={t('clearAllTitle')}
        >
            {button}
        </ConfirmDialog>
    );
}

function isSettledScenarioStore(store: ScenarioStore): boolean {
    return store === ScenarioStore.Account || store === ScenarioStore.Local;
}

function isTakenByOtherTool(
    records: readonly SavedScenarioRecord[],
    name: string,
    tool: ScenarioTool,
): boolean {
    return records.some(
        (record) => record.name === name && !isScenarioOf(record, tool),
    );
}

function LocalScenarios({ onLoad, query, tool }: ScenarioStoreProperties) {
    const t = useTranslations('propTools.savedScenarios');
    const [scenarios, setScenarios] = useState<SavedScenarioRecord[]>([]);

    useEffect(() => {
        setScenarios(loadScenarios());
    }, []);

    const handleSave = (name: string) => {
        if (isTakenByOtherTool(scenarios, name, tool)) {
            return Promise.resolve(t('nameTaken'));
        }
        const filtered = scenarios.filter((s) => s.name !== name);
        const next: SavedScenarioRecord[] = [
            ...filtered,
            { name, params: query, savedAt: Date.now() },
        ].toSorted((a, b) => b.savedAt - a.savedAt);
        persistScenarios(next);
        setScenarios(next);
        return Promise.resolve(null);
    };

    const handleReplace = (record: SavedScenarioRecord) => {
        const next = scenarios.map((s) =>
            s.name === record.name
                ? { ...s, params: query, savedAt: Date.now() }
                : s,
        );
        persistScenarios(next);
        setScenarios(next);
    };

    const handleDelete = (record: SavedScenarioRecord) => {
        const next = scenarios.filter((s) => s.name !== record.name);
        persistScenarios(next);
        setScenarios(next);
    };

    const handleClearAll = () => {
        persistScenarios([]);
        setScenarios([]);
    };

    return (
        <ScenarioPanel
            busy={false}
            clearAllConfirmation={t('clearLocalWarning')}
            heading={t('localHeading')}
            loadError={null}
            onClearAll={handleClearAll}
            onDelete={handleDelete}
            onLoad={onLoad}
            onReplace={handleReplace}
            onSave={handleSave}
            scenarios={scenarios.filter((record) => isScenarioOf(record, tool))}
        />
    );
}

function ScenarioPanel<TRecord extends SavedScenarioRecord>({
    busy,
    clearAllConfirmation,
    heading,
    loadError,
    onClearAll,
    onDelete,
    onLoad,
    onReplace,
    onSave,
    scenarios,
}: ScenarioPanelProperties<TRecord>) {
    const t = useTranslations('propTools.savedScenarios');
    type SavedScenarioFormValues = z.infer<typeof savedScenarioFormSchema>;
    const form = useForm<SavedScenarioFormValues>({
        defaultValues: { name: '' },
        resolver: zodResolver(savedScenarioFormSchema),
    });
    const formId = useId();

    const handleSave = form.handleSubmit(async (values) => {
        const error = await onSave(values.name);
        if (error === null) {
            form.reset({ name: '' });
        } else {
            form.setError('name', { message: error });
        }
    });

    return (
        <div className="flex flex-col gap-3">
            <div className="text-sm font-semibold">{t('saveTitle')}</div>
            <form className="flex gap-2" noValidate onSubmit={handleSave}>
                <Controller
                    control={form.control}
                    name="name"
                    render={({ field, fieldState }) => (
                        <Field
                            className="flex-1"
                            data-invalid={fieldState.invalid}
                        >
                            <Input
                                aria-invalid={fieldState.invalid}
                                id={`${formId}-name`}
                                placeholder={t('name')}
                                type="text"
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Button disabled={busy} type="submit">
                    {t('save')}
                </Button>
            </form>

            <div className="flex flex-col gap-2 border-t border-line pt-3">
                <PanelSubheading>{heading}</PanelSubheading>
                {loadError === null ? null : (
                    <Alert variant="destructive">
                        <AlertDescription>{loadError}</AlertDescription>
                        <RetryFailedLoads className="mt-2" />
                    </Alert>
                )}
                {scenarios === null ? (
                    loadError === null && <ScenarioStoreLoading />
                ) : scenarios.length === 0 ? (
                    <EmptyState
                        icon={Bookmark}
                        size={EmptyStateSize.Compact}
                        title={t('empty')}
                    />
                ) : (
                    <ul
                        className={cn(
                            'app-prop-calculator__saved-scenarios-list',
                            'flex flex-col gap-1',
                        )}
                    >
                        {scenarios.map((s) => (
                            <li
                                className={cn(
                                    'app-prop-calculator__saved-scenario-item',
                                    '-mx-2 flex items-center justify-between gap-2 rounded-md px-2 py-1 hover:bg-accent',
                                )}
                                key={s.name}
                            >
                                <Button
                                    className="min-w-0 flex-1 justify-start px-0 text-left font-normal wrap-anywhere whitespace-normal hover:bg-transparent has-[>svg]:px-0"
                                    onClick={() => onLoad(s)}
                                    size="sm"
                                    type="button"
                                    variant="ghost"
                                >
                                    {s.name}
                                </Button>
                                <RowActionsMenu
                                    actions={[
                                        {
                                            confirm: {
                                                confirmLabel:
                                                    t('replaceConfirm'),
                                                description:
                                                    t('replaceDescription'),
                                                title: t('replaceTitle', {
                                                    name: s.name,
                                                }),
                                            },
                                            icon: RotateCcw,
                                            kind: RowActionKind.Select,
                                            label: t('replace'),
                                            onSelect: () => onReplace(s),
                                        },
                                        deleteRowAction({
                                            description: t('deleteDescription'),
                                            onDelete: () => onDelete(s),
                                            title: t('deleteTitle', {
                                                name: s.name,
                                            }),
                                        }),
                                    ]}
                                    isPending={busy}
                                    label={s.name}
                                />
                            </li>
                        ))}
                    </ul>
                )}
                {scenarios !== null && scenarios.length > 0 && (
                    <ClearAllButton
                        busy={busy}
                        confirmation={clearAllConfirmation}
                        onClearAll={onClearAll}
                    />
                )}
            </div>
        </div>
    );
}

function ScenarioStoreError({
    message,
    onRetry,
}: ScenarioStoreErrorProperties) {
    const t = useTranslations('common.actions');
    return (
        <div className="flex flex-col items-start gap-2">
            <Alert variant="destructive">
                <AlertDescription>{message}</AlertDescription>
            </Alert>
            <Button onClick={onRetry} size="sm" type="button" variant="outline">
                {t('tryAgain')}
            </Button>
        </div>
    );
}

function ScenarioStoreLoading() {
    const t = useTranslations('propTools.savedScenarios');
    return (
        <div aria-busy="true" className="flex flex-col gap-2">
            <span className="sr-only" role="status">
                {t('loading')}
            </span>
            {SCENARIO_SKELETON_ROWS.map((row) => (
                <Skeleton className="h-8 w-full" key={row} />
            ))}
        </div>
    );
}

function ScenarioStores({ onLoad, query, tool }: ScenarioStoreProperties) {
    const t = useTranslations('propTools.savedScenarios');
    const session = useSession();
    const userId = session.data?.user.id ?? null;
    const store = scenarioStoreFor({
        hasError: session.error !== null,
        isPending: session.isPending,
        userId,
    });
    const [settledStore, setSettledStore] = useState<null | ScenarioStore>(
        null,
    );
    if (store !== settledStore && isSettledScenarioStore(store)) {
        setSettledStore(store);
    }
    switch (visibleScenarioStore(store, settledStore)) {
        case ScenarioStore.Account: {
            return userId === null ? null : (
                <AccountScenarios
                    onLoad={onLoad}
                    query={query}
                    tool={tool}
                    userId={userId}
                />
            );
        }
        case ScenarioStore.Local: {
            return <LocalScenarios onLoad={onLoad} query={query} tool={tool} />;
        }
        case ScenarioStore.Pending: {
            return <ScenarioStoreLoading />;
        }
        case ScenarioStore.Unavailable: {
            return (
                <ScenarioStoreError
                    message={t('signInUnknown')}
                    onRetry={() => void session.refetch()}
                />
            );
        }
    }
}

function visibleScenarioStore(
    store: ScenarioStore,
    settledStore: null | ScenarioStore,
): ScenarioStore {
    return settledStore === ScenarioStore.Local &&
        !isSettledScenarioStore(store)
        ? ScenarioStore.Local
        : store;
}
