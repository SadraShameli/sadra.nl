'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    AlertCircle,
    CheckCircle2,
    KeyRound,
    Star,
    TriangleAlert,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { type ReactNode, useMemo, useState } from 'react';
import { useForm, useFormState, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import type { CredentialDescriptor } from '~/lib/accounting/credentials/index';
import type { CredentialKind } from '~/lib/accounting/credentials/registry';

import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { FormDialog } from '~/components/FormDialog';
import { LoadNotice } from '~/components/LoadedContent';
import {
    deleteRowAction,
    editRowAction,
    type RowAction,
    RowActionKind,
    RowActionsMenu,
} from '~/components/RowActionsMenu';
import { SampledText } from '~/components/SampledText';
import { ToolPanel } from '~/components/ToolPanel';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '~/components/ui/dialog';
import { EmptyStatePanel } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { Spinner } from '~/components/ui/spinner';
import {
    useDisplayDate,
    useDisplayDateTime,
} from '~/components/useDisplayDateTime';
import {
    CredentialRegistry,
    CredentialRole,
    MetaFieldType,
} from '~/lib/accounting/credentials/index';
import { errorMessage } from '~/lib/errorMessage';
import { sentenceOf } from '~/lib/i18n/sentenceOf';
import {
    type CredentialUpdateInput,
    credentialUpdateSchemaFor,
} from '~/lib/schemas/accounting';
import { useTRPC } from '~/trpc/react';

import { CredentialFormFields } from './CredentialFormFields';
import { DialogMode, useDialogSubmitLabels } from './dialogSubmitLabels';
import { useRefreshCredentials } from './useRefreshCredentials';

interface ConnectionTest {
    readonly detail: string;
    readonly isPassed: boolean;
}

type StoredCredential = {
    createdAt: Date | string;
    id: string;
    isActive: boolean;
    kind: CredentialKind;
    label: string;
    lastUsedAt: Date | null | string;
    meta: Record<string, unknown>;
};

const ROLE_ORDER: readonly CredentialRole[] = [
    CredentialRole.Accounting,
    CredentialRole.Transactions,
];

const PLACEHOLDER_ROWS: Readonly<Record<CredentialRole, readonly string[]>> = {
    [CredentialRole.Accounting]: ['first'],
    [CredentialRole.Transactions]: ['first', 'second'],
};

export function ConnectionsManager() {
    const t = useTranslations('accounting.connections.manager');
    const credentialText = useTranslations(
        'accounting.connections.credentials',
    );
    const pendingFacts: Readonly<Record<CredentialRole, string>> = {
        [CredentialRole.Accounting]: `eBoekhouden · ${credentialText('eboekhoudenSource')}: sadranl`,
        [CredentialRole.Transactions]: `Wise · ${credentialText('wiseIncoming')} · ${credentialText('wiseProfile')}: 12345678`,
    };
    const loads = useTranslations('accounting.labels.loads');
    const formatDate = useDisplayDate();
    const formatDateTime = useDisplayDateTime();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const refresh = useRefreshCredentials();
    const credentialsQ = useQuery(
        api.accounting.credentials.list.queryOptions(),
    );
    const testMut = useMutation(
        api.accounting.credentials.test.mutationOptions(),
    );
    const activationMutation = useMutation(
        api.accounting.credentials.setActive.mutationOptions({
            onSuccess: () =>
                queryClient.invalidateQueries(
                    api.accounting.credentials.list.pathFilter(),
                ),
        }),
    );
    const deletionMutation = useMutation(
        api.accounting.credentials.delete.mutationOptions({
            onSuccess: refresh,
        }),
    );

    const [tests, setTests] = useState<ReadonlyMap<string, ConnectionTest>>(
        new Map(),
    );
    const [editing, setEditing] = useState<null | StoredCredential>(null);

    const grouped = useMemo(() => {
        const byRole: Record<CredentialRole, StoredCredential[]> = {
            accounting: [],
            transactions: [],
        };
        const credentials = credentialsQ.data ?? [];
        for (const c of credentials) {
            const role = CredentialRegistry.instance.get(c.kind)?.role;
            if (role) byRole[role].push(c);
        }
        return byRole;
    }, [credentialsQ.data]);

    const activate = (cred: StoredCredential) => {
        activationMutation.mutate(
            { id: cred.id },
            {
                onSuccess: () =>
                    toast.success(t('activated', { label: cred.label })),
            },
        );
    };

    const runTest = async ({ id }: StoredCredential) => {
        const show = (result: ConnectionTest) =>
            setTests((shown) => new Map(shown).set(id, result));
        try {
            const { detail, ok } = await testMut.mutateAsync({ id });
            show({ detail, isPassed: ok });
            if (ok)
                await queryClient.invalidateQueries(
                    api.accounting.credentials.list.pathFilter(),
                );
        } catch (error) {
            show({ detail: errorMessage(error), isPassed: false });
        }
    };

    const renderCard = (
        cred: StoredCredential,
        isActive: boolean,
        canSetActive: boolean,
    ) => {
        const descriptor = CredentialRegistry.instance.get(cred.kind);
        const isTesting = testMut.isPending && testMut.variables.id === cred.id;
        const test = tests.get(cred.id);
        const isDeleting =
            deletionMutation.isPending &&
            deletionMutation.variables.id === cred.id;
        const isActivating =
            activationMutation.isPending &&
            activationMutation.variables.id === cred.id;
        const actions: RowAction[] = [
            ...(canSetActive && !isActive
                ? [
                      {
                          icon: Star,
                          isDisabled: isActivating,
                          kind: RowActionKind.Select,
                          label: t('setActive'),
                          onSelect: () => activate(cred),
                      } satisfies RowAction,
                  ]
                : []),
            ...(descriptor?.requiresSecret === false
                ? []
                : [
                      {
                          icon: CheckCircle2,
                          isDisabled: isTesting,
                          kind: RowActionKind.Select,
                          label: t('test'),
                          onSelect: () => void runTest(cred),
                      } satisfies RowAction,
                  ]),
            editRowAction(() => setEditing(cred), !descriptor),
            deleteRowAction({
                description: t('deleteDescription'),
                onDelete: () =>
                    deletionMutation.mutate(
                        { id: cred.id },
                        {
                            onSuccess: () => toast.success(t('deleted')),
                        },
                    ),
                title: t('deleteTitle', { label: cred.label }),
            }),
        ];
        return (
            <ConnectionRow
                dates={[
                    t('added', { date: formatDate(cred.createdAt) }),
                    cred.lastUsedAt
                        ? t('lastUsed', {
                              date: formatDateTime(cred.lastUsedAt),
                          })
                        : t('neverUsed'),
                ]}
                facts={
                    <ConnectionFacts
                        descriptor={descriptor}
                        kind={cred.kind}
                        meta={cred.meta}
                    />
                }
                key={cred.id}
                label={cred.label}
                menu={
                    <RowActionsMenu
                        actions={actions}
                        isPending={isDeleting}
                        label={cred.label}
                    />
                }
                status={
                    <>
                        <StatusBadge
                            tone={
                                isActive
                                    ? StatusBadgeTone.Neutral
                                    : StatusBadgeTone.Quiet
                            }
                        >
                            {t(isActive ? 'active' : 'inactive')}
                        </StatusBadge>
                        {(isActivating || isDeleting) && (
                            <Spinner className="size-3" />
                        )}
                    </>
                }
                test={
                    isTesting ? (
                        <TestLine icon={<Spinner />}>{t('testing')}</TestLine>
                    ) : (
                        test && (
                            <TestLine
                                icon={
                                    test.isPassed ? (
                                        <CheckCircle2 aria-hidden />
                                    ) : (
                                        <TriangleAlert aria-hidden />
                                    )
                                }
                            >
                                {sentenceOf(
                                    test.isPassed
                                        ? t('testPassed', {
                                              detail: test.detail,
                                          })
                                        : test.detail,
                                )}
                            </TestLine>
                        )
                    )
                }
            />
        );
    };

    return (
        <div className="flex flex-col gap-6">
            <LoadNotice noun={loads('connections')} query={credentialsQ} />
            {credentialsQ.data?.length === 0 && (
                <EmptyStatePanel
                    description={t('emptyDescription')}
                    icon={KeyRound}
                    title={t('emptyTitle')}
                />
            )}

            {ROLE_ORDER.map((role) => {
                const group = grouped[role];
                if (!credentialsQ.isPending && group.length === 0) return null;
                const activeId =
                    group.find((c) => c.isActive)?.id ?? group[0]?.id;
                return (
                    <ToolPanel
                        description={t(`sectionDescription.${role}`)}
                        key={role}
                        title={t(`sectionTitle.${role}`)}
                    >
                        <ul className="m-0 flex list-none flex-col p-0">
                            {credentialsQ.isPending &&
                                PLACEHOLDER_ROWS[role].map((row) => (
                                    <ConnectionRow
                                        dates={[
                                            t('added', { date: '28 Oct 2025' }),
                                            t('lastUsed', {
                                                date: '24 Dec 2026, 08:41',
                                            }),
                                        ].map((text) => (
                                            <SampledText key={text}>
                                                {text}
                                            </SampledText>
                                        ))}
                                        facts={
                                            <SampledText>
                                                {pendingFacts[role]}
                                            </SampledText>
                                        }
                                        key={row}
                                        label={<SkeletonText />}
                                        menu={<SkeletonText className="w-4" />}
                                        status={
                                            <Badge className="h-5.5">
                                                <SkeletonText className="w-10" />
                                            </Badge>
                                        }
                                    />
                                ))}
                            {group.map((cred) =>
                                renderCard(
                                    cred,
                                    cred.id === activeId,
                                    group.length > 1,
                                ),
                            )}
                        </ul>
                    </ToolPanel>
                );
            })}

            <EditCredentialDialog
                credential={editing}
                onClose={() => setEditing(null)}
                onSaved={refresh}
            />
        </div>
    );
}

function ConnectionFacts({
    descriptor,
    kind,
    meta,
}: {
    readonly descriptor: CredentialDescriptor | undefined;
    readonly kind: string;
    readonly meta: Record<string, unknown>;
}) {
    const t = useTranslations('accounting.connections.manager');
    const credentialText = useTranslations(
        'accounting.connections.credentials',
    );
    const settings = (descriptor?.metaFields ?? []).flatMap((field) => {
        const value = meta[field.key];
        const label = credentialText(field.labelKey);
        if (field.type === MetaFieldType.Boolean)
            return value === true ? [label] : [];
        const isKnown =
            (typeof value === 'string' || typeof value === 'number') &&
            value !== '' &&
            value !== field.defaultValue;
        return isKnown ? [t('metaValue', { label, value: String(value) })] : [];
    });
    return [descriptor?.label ?? kind, ...settings].join(' · ');
}

function ConnectionRow({
    dates,
    facts,
    label,
    menu,
    status,
    test,
}: {
    readonly dates: readonly ReactNode[];
    readonly facts: ReactNode;
    readonly label: ReactNode;
    readonly menu: ReactNode;
    readonly status: ReactNode;
    readonly test?: ReactNode;
}) {
    return (
        <li className="flex items-start justify-between gap-4 border-b border-line-faint py-4 first:pt-0 last:border-b-0 last:pb-0">
            <div className="flex min-w-0 flex-col gap-1">
                <div className="flex items-center gap-2">
                    <span className="min-w-0 type-small font-medium wrap-anywhere text-ink">
                        {label}
                    </span>
                    {status}
                </div>
                <div className="text-sm text-pretty text-ink-muted">
                    {facts}
                </div>
                <div className="flex flex-col text-xs text-ink-muted md:flex-row md:gap-3">
                    {dates.map((date, index) => (
                        <span key={index}>{date}</span>
                    ))}
                </div>
                <div className="empty:hidden" role="status">
                    {test}
                </div>
            </div>
            {menu}
        </li>
    );
}

function EditCredentialDialog({
    credential,
    onClose,
    onSaved,
}: {
    credential: null | StoredCredential;
    onClose: () => void;
    onSaved: () => Promise<void>;
}) {
    return (
        <Dialog
            onOpenChange={(o) => {
                if (!o) onClose();
            }}
            open={credential !== null}
        >
            {credential && (
                <EditCredentialForm
                    credential={credential}
                    onClose={onClose}
                    onSaved={onSaved}
                />
            )}
        </Dialog>
    );
}

function EditCredentialFields({
    credential,
    descriptor,
    onClose,
    onSaved,
}: {
    credential: StoredCredential;
    descriptor: CredentialDescriptor;
    onClose: () => void;
    onSaved: () => Promise<void>;
}) {
    const t = useTranslations('accounting.connections.manager');
    const submitLabels = useDialogSubmitLabels(DialogMode.Edit);
    const api = useTRPC();
    const updateMut = useMutation(
        api.accounting.credentials.update.mutationOptions({ gcTime: 0 }),
    );
    const form = useForm<CredentialUpdateInput>({
        defaultValues: {
            id: credential.id,
            label: credential.label,
            meta: credential.meta,
            secret: undefined,
        },
        resolver: zodResolver(credentialUpdateSchemaFor(credential.kind)),
    });
    const { errors } = useFormState({ control: form.control });
    const label = useWatch({ control: form.control, name: 'label' }) ?? '';
    const secret = useWatch({ control: form.control, name: 'secret' }) ?? '';
    const meta = useWatch({ control: form.control, name: 'meta' }) ?? {};

    const save = async (values: CredentialUpdateInput) => {
        const trimmedSecret = values.secret?.trim();
        try {
            await updateMut.mutateAsync({
                id: credential.id,
                label: values.label?.trim(),
                meta: values.meta,
                secret:
                    trimmedSecret && trimmedSecret.length > 0
                        ? trimmedSecret
                        : undefined,
            });
        } catch {
            return;
        }
        toast.success(t('updated'));
        await onSaved();
        onClose();
    };

    return (
        <FormDialog
            form={form}
            onCancel={onClose}
            onSubmit={save}
            pending={updateMut.isPending}
            title={t('editTitle')}
            {...submitLabels}
        >
            <CredentialFormFields
                credentialId={credential.id}
                descriptor={descriptor}
                errors={errors}
                label={label}
                meta={meta}
                onLabelChange={(v) =>
                    form.setValue('label', v, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                onMetaChange={(v) =>
                    form.setValue('meta', v, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                onSecretChange={(v) =>
                    form.setValue('secret', v, {
                        shouldDirty: true,
                        shouldValidate: true,
                    })
                }
                secret={secret}
            />

            {updateMut.error && (
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>
                        {updateMut.error.message}
                    </AlertDescription>
                </Alert>
            )}
        </FormDialog>
    );
}

function EditCredentialForm({
    credential,
    onClose,
    onSaved,
}: {
    credential: StoredCredential;
    onClose: () => void;
    onSaved: () => Promise<void>;
}) {
    const t = useTranslations('accounting.connections.manager');
    const descriptor = CredentialRegistry.instance.get(credential.kind);
    if (descriptor === undefined) {
        return (
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{t('editTitle')}</DialogTitle>
                </DialogHeader>
                <Alert variant="destructive">
                    <AlertCircle className="size-4" />
                    <AlertDescription>
                        {t('unknownKind', { kind: credential.kind })}
                    </AlertDescription>
                </Alert>
                <DialogFooter>
                    <Button onClick={onClose} variant="outline">
                        {t('close')}
                    </Button>
                </DialogFooter>
            </DialogContent>
        );
    }

    return (
        <EditCredentialFields
            credential={credential}
            descriptor={descriptor}
            onClose={onClose}
            onSaved={onSaved}
        />
    );
}

function TestLine({
    children,
    icon,
}: {
    readonly children: ReactNode;
    readonly icon: ReactNode;
}) {
    return (
        <div className="flex items-start gap-2 pt-1 text-sm text-pretty text-ink [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0">
            {icon}
            <span className="min-w-0">{children}</span>
        </div>
    );
}
