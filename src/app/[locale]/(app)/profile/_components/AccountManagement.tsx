'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, UserCog, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { sortByText } from '~/app/[locale]/(app)/profile/_components/ProfileTable';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import {
    deleteRowAction,
    type RowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import {
    DataTable,
    type DataTableColumn,
    DataTableFilterFunction,
    hasActiveTableFilter,
} from '~/components/ui/data-table';
import { DataTableFacetSelect } from '~/components/ui/data-table-facet-select';
import { Dialog } from '~/components/ui/dialog';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { Field, FieldError, FieldLabel } from '~/components/ui/field';
import { Input } from '~/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '~/components/ui/select';
import { authClient } from '~/lib/auth/client';
import { resolveRole, ROLE, type Role } from '~/lib/auth/roles';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    type AdminUserCreateInput,
    adminUserCreateInputSchema,
} from '~/lib/schemas/auth';
import { cn } from '~/lib/utilities';

interface UserRow {
    createdAt: Date | string;
    email: string;
    id: string;
    image?: null | string;
    name: string;
    role?: null | string;
}

export function AccountManagement({ callerRole }: { callerRole: Role }) {
    const { format, t } = useText('profile.users');
    const authErrorText = useAuthErrorText();
    const isRoot = callerRole === 'root';
    const [rows, setRows] = useState<UserRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [pending, setPending] = useState(false);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

    const refetch = useCallback(async () => {
        const result = await authClient.admin.listUsers({
            query: { limit: 200 },
        });
        if (result.data) setRows(result.data.users);
    }, []);

    useEffect(() => {
        void refetch().finally(() => setLoading(false));
    }, [refetch]);

    const onSetRole = useCallback(
        async (userId: string, role: 'admin' | 'user') => {
            setPending(true);
            try {
                const result = await authClient.admin.setRole({ role, userId });
                if (result.error) {
                    toast.error(authErrorText(result.error, t('roleFailed')));
                    return;
                }
                toast.success(t('roleUpdated'));
                await refetch();
            } finally {
                setPending(false);
            }
        },
        [authErrorText, refetch, t],
    );

    const onDelete = useCallback(
        async (userId: string) => {
            setPending(true);
            try {
                const result = await authClient.admin.removeUser({ userId });
                if (result.error) {
                    toast.error(authErrorText(result.error, t('deleteFailed')));
                    return;
                }
                toast.success(t('deleted'));
                await refetch();
            } finally {
                setPending(false);
            }
        },
        [authErrorText, refetch, t],
    );

    const onCreate = async (values: AdminUserCreateInput) => {
        setPending(true);
        try {
            const result = await authClient.admin.createUser({
                email: values.email,
                name: values.name,
                password: values.password,
                role: values.role,
            });
            if (result.error) {
                toast.error(authErrorText(result.error, t('createFailed')));
                return;
            }
            toast.success(t('created'));
            setIsCreateOpen(false);
            await refetch();
        } finally {
            setPending(false);
        }
    };

    const columns = useMemo<DataTableColumn<UserRow>[]>(
        () => [
            {
                accessorKey: 'name',
                cell: ({ row }) => (
                    <span className="font-medium text-foreground">
                        {row.original.name}
                    </span>
                ),
                header: t('name'),
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'email',
                cell: ({ row }) => (
                    <span className="text-xs text-muted-foreground">
                        {row.original.email}
                    </span>
                ),
                header: t('email'),
            },
            {
                accessorFn: (user) =>
                    t(`roles.${resolveRole(null, user.role)}`),
                cell: ({ row }) => (
                    <RoleBadge role={row.original.role ?? 'user'} />
                ),
                filterFn: DataTableFilterFunction.Equals,
                header: t('role'),
                id: 'role',
                sortFn: sortByText(format),
            },
            {
                accessorKey: 'createdAt',
                cell: ({ row }) => (
                    <span className="text-xs text-muted-foreground">
                        {format.date(row.original.createdAt)}
                    </span>
                ),
                header: t('joined'),
            },
            rowActionsColumn<UserRow>({
                actionsOf: (user) => {
                    const role = user.role ?? ROLE.USER;
                    const nextRole =
                        role === ROLE.ADMIN ? ROLE.USER : ROLE.ADMIN;
                    const canChangeRole = isRoot && role !== ROLE.ROOT;
                    const canDelete =
                        role !== ROLE.ROOT && (isRoot || role === ROLE.USER);
                    return [
                        ...(canChangeRole
                            ? [
                                  {
                                      icon: UserCog,
                                      kind: RowActionKind.Select,
                                      label: t('changeRole', {
                                          role: t(`roles.${nextRole}`),
                                      }),
                                      onSelect: () =>
                                          void onSetRole(user.id, nextRole),
                                  } satisfies RowAction,
                              ]
                            : []),
                        ...(canDelete
                            ? [
                                  deleteRowAction({
                                      description: t('deleteDescription'),
                                      onDelete: () => void onDelete(user.id),
                                      title: t('deleteTitle', {
                                          name: user.name,
                                      }),
                                  }),
                              ]
                            : []),
                    ];
                },
                isPendingOf: () => pending,
                labelOf: (user) => user.name,
            }),
        ],
        [format, isRoot, onDelete, onSetRole, pending, t],
    );

    return (
        <ToolPanel
            actions={
                isRoot ? (
                    <Button
                        className="gap-1"
                        onClick={() => setIsCreateOpen(true)}
                        size="sm"
                    >
                        <Plus className="size-4" /> {t('new')}
                    </Button>
                ) : undefined
            }
            className={cn('app-profile__account-management')}
            contentClassName="gap-3"
            title={t('title')}
        >
            <DataTable
                columns={columns}
                data={rows}
                emptyState={(table) =>
                    hasActiveTableFilter(table) ? (
                        <NoMatchesState icon={Users} noun={t('noun')} />
                    ) : (
                        <EmptyState icon={Users} title={t('emptyTitle')} />
                    )
                }
                headerActions={(table) => (
                    <DataTableFacetSelect
                        column={table.getColumn('role')}
                        placeholder={t('allRoles')}
                    />
                )}
                isLoading={loading}
                rowId={(r) => r.id}
                showFilter
            />

            {isRoot && (
                <CreateUserDialog
                    onClose={() => setIsCreateOpen(false)}
                    onSubmit={onCreate}
                    open={isCreateOpen}
                    pending={pending}
                />
            )}
        </ToolPanel>
    );
}

function CreateUserDialog({
    onClose,
    onSubmit,
    open,
    pending,
}: {
    onClose: () => void;
    onSubmit: (values: AdminUserCreateInput) => Promise<unknown>;
    open: boolean;
    pending: boolean;
}) {
    const t = useTranslations('profile.users');
    const form = useForm<AdminUserCreateInput>({
        defaultValues: { email: '', name: '', password: '', role: 'user' },
        mode: 'onTouched',
        resolver: zodResolver(adminUserCreateInputSchema),
    });
    const formId = useId();

    useEffect(() => {
        if (!open) {
            form.reset({ email: '', name: '', password: '', role: 'user' });
        }
    }, [open, form]);

    return (
        <Dialog
            onOpenChange={(o) => {
                if (!o) onClose();
            }}
            open={open}
        >
            <FormDialog
                form={form}
                onCancel={onClose}
                onSubmit={onSubmit}
                pending={pending}
                pendingLabel={t('creating')}
                submitLabel={t('create')}
                title={t('createTitle')}
            >
                <FormTextField
                    control={form.control}
                    label={t('name')}
                    name="name"
                />
                <Controller
                    control={form.control}
                    name="email"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-email`}>
                                {t('email')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                autoComplete="off"
                                id={`${formId}-email`}
                                type="email"
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="password"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-password`}>
                                {t('password')}
                            </FieldLabel>
                            <Input
                                aria-invalid={fieldState.invalid}
                                autoComplete="new-password"
                                id={`${formId}-password`}
                                type="password"
                                {...field}
                            />
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
                <Controller
                    control={form.control}
                    name="role"
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={`${formId}-role`}>
                                {t('role')}
                            </FieldLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                            >
                                <SelectTrigger
                                    aria-invalid={fieldState.invalid}
                                    id={`${formId}-role`}
                                >
                                    <SelectValue>
                                        {t(`roles.${field.value}`)}
                                    </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="user">
                                        {t('roles.user')}
                                    </SelectItem>
                                    <SelectItem value="admin">
                                        {t('roles.admin')}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                            <FieldError errors={[fieldState.error]} />
                        </Field>
                    )}
                />
            </FormDialog>
        </Dialog>
    );
}

function RoleBadge({ role }: { role: string }) {
    const t = useTranslations('profile.users.roles');
    return <Badge>{t(resolveRole(null, role))}</Badge>;
}
