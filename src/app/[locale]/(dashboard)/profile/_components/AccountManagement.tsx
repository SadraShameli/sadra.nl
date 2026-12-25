'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Plus, UserCog, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { sortByText } from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import {
    DashboardActions,
    StatusBadge,
    StatusBadgeTone,
} from '~/components/dashboard';
import { DisplayDate } from '~/components/DisplayDate';
import { FormDialog } from '~/components/FormDialog';
import { FormTextField } from '~/components/FormFields';
import { LoadedContent } from '~/components/LoadedContent';
import {
    deleteRowAction,
    type RowAction,
    RowActionKind,
    rowActionsColumn,
} from '~/components/RowActionsMenu';
import { Button } from '~/components/ui/button';
import { Card, CardContent } from '~/components/ui/card';
import { ConfirmTone } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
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
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { accountLabel } from '~/lib/auth/accountName';
import { authClient } from '~/lib/auth/client';
import { resolveRole, ROLE, type Role } from '~/lib/auth/roles';
import { useAuthErrorText } from '~/lib/auth/useAuthErrorText';
import { useText } from '~/lib/i18n/useText';
import {
    type AdminUserCreateInput,
    adminUserCreateInputSchema,
} from '~/lib/schemas/auth';

const USERS_PAGE_SIZE = 200;
const USERS_QUERY = {
    queryFn: loadUsers,
    queryKey: ['admin', 'users'],
    refetchOnMount: 'always',
} as const;

const ROLE_TONE: Readonly<Record<Role, StatusBadgeTone>> = {
    admin: StatusBadgeTone.Quiet,
    root: StatusBadgeTone.Attention,
    user: StatusBadgeTone.Neutral,
};

interface UserRow {
    createdAt: Date | string;
    email: string;
    id: string;
    image?: null | string;
    name: string;
    role?: null | string;
}

class UserListError extends Error {
    constructor(message = 'Could not load users') {
        super(message);
        this.name = 'UserListError';
    }
}

export function AccountManagement({ callerRole }: { callerRole: Role }) {
    const { format, t } = useText('profile.users');
    const authErrorText = useAuthErrorText();
    const isRoot = callerRole === 'root';
    const users = useQuery(USERS_QUERY);
    const { refetch } = users;
    const rows = useMemo(() => users.data ?? [], [users.data]);
    const [pending, setPending] = useState(false);
    const [isCreateOpen, setIsCreateOpen] = useState(false);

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
                accessorFn: accountLabel,
                cell: ({ row }) => (
                    <span className="font-medium text-foreground">
                        {accountLabel(row.original)}
                    </span>
                ),
                header: t('name'),
                id: 'name',
                meta: { isRowHeader: true },
            },
            {
                accessorKey: 'email',
                cell: ({ row }) => (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="block max-w-72 truncate text-ink-muted table-cards:max-w-none">
                                {row.original.email}
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>{row.original.email}</TooltipContent>
                    </Tooltip>
                ),
                header: t('email'),
                meta: { isLongText: false },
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
                    <span className="text-ink-muted">
                        <DisplayDate value={row.original.createdAt} />
                    </span>
                ),
                header: t('joined'),
                meta: { kind: DataTableColumnKind.Date },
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
                                      confirm: {
                                          confirmLabel: t('changeRole', {
                                              role: t(`roles.${nextRole}`),
                                          }),
                                          description: t(
                                              `roleEffects.${nextRole}`,
                                          ),
                                          title: t('changeRoleTitle', {
                                              name: accountLabel(user),
                                              role: t(`roles.${nextRole}`),
                                          }),
                                          tone: ConfirmTone.Default,
                                      },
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
                                          name: accountLabel(user),
                                      }),
                                  }),
                              ]
                            : []),
                    ];
                },
                isPendingOf: () => pending,
                labelOf: accountLabel,
            }),
        ],
        [format, isRoot, onDelete, onSetRole, pending, t],
    );

    return (
        <>
            {isRoot && (
                <DashboardActions>
                    <Button onClick={() => setIsCreateOpen(true)}>
                        <Plus className="size-4" /> {t('new')}
                    </Button>
                </DashboardActions>
            )}
            <Card>
                <CardContent>
                    <LoadedContent noun={t('noun')} query={users}>
                        <DataTable
                            columns={columns}
                            data={rows}
                            emptyState={(table) =>
                                hasActiveTableFilter(table) ? (
                                    <NoMatchesState
                                        icon={Users}
                                        noun={t('noun')}
                                    />
                                ) : (
                                    <EmptyState
                                        icon={Users}
                                        title={t('emptyTitle')}
                                    />
                                )
                            }
                            filterPlaceholder={t('search')}
                            headerActions={(table) => (
                                <DataTableFacetSelect
                                    column={table.getColumn('role')}
                                    placeholder={t('allRoles')}
                                />
                            )}
                            initialSorting={[{ desc: false, id: 'name' }]}
                            isLoading={users.isPending}
                            rowId={(r) => r.id}
                        />
                    </LoadedContent>
                </CardContent>
            </Card>

            {isRoot && (
                <CreateUserDialog
                    onClose={() => setIsCreateOpen(false)}
                    onSubmit={onCreate}
                    open={isCreateOpen}
                    pending={pending}
                />
            )}
        </>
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

async function loadUsers(): Promise<UserRow[]> {
    const users: UserRow[] = [];
    for (;;) {
        const { data, error } = await authClient.admin.listUsers({
            query: {
                limit: USERS_PAGE_SIZE,
                offset: users.length,
                sortBy: 'email',
                sortDirection: 'asc',
            },
        });
        if (error) throw new UserListError(error.message);
        users.push(...data.users);
        if (data.users.length < USERS_PAGE_SIZE) return users;
    }
}

function RoleBadge({ role }: { role: string }) {
    const t = useTranslations('profile.users.roles');
    const resolved = resolveRole(null, role);
    return <StatusBadge tone={ROLE_TONE[resolved]}>{t(resolved)}</StatusBadge>;
}
