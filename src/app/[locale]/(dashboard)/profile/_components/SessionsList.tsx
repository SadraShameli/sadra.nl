'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { LogOut, Monitor, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { sortByText } from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { StatusBadge, StatusBadgeTone } from '~/components/dashboard';
import { LoadedContent } from '~/components/LoadedContent';
import { MissingValue } from '~/components/MissingValue';
import { RelativeTime } from '~/components/RelativeTime';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { ToolPanel } from '~/components/ToolPanel';
import { Button } from '~/components/ui/button';
import { ConfirmDialog } from '~/components/ui/confirm-dialog';
import {
    DataTable,
    type DataTableColumn,
    DataTableColumnKind,
    hasActiveTableFilter,
} from '~/components/ui/data-table';
import { EmptyState, NoMatchesState } from '~/components/ui/empty-state';
import { FilterSelect } from '~/components/ui/filter-select';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { useTRPC } from '~/trpc/react';

const SESSION_REFRESH_MS = 60_000;
const SKELETON_ROWS = 3;

const STATUS_VALUES = ['all', 'current', 'others'] as const;

export function SessionsList({ userId }: { readonly userId: string }) {
    type StatusFilter = (typeof STATUS_VALUES)[number];
    const t = useTranslations('profile.sessions');
    const format = useLocaleFormat();
    const api = useTRPC();
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const sessions = useQuery(
        api.user.sessions.list.queryOptions(
            { userId },
            {
                gcTime: 0,
                refetchInterval: SESSION_REFRESH_MS,
                refetchOnMount: true,
                refetchOnWindowFocus: 'always',
                retry: false,
                staleTime: 5000,
            },
        ),
    );
    const { data, error, isPending: loading, refetch } = sessions;
    const { isPending: pending, mutate } = useMutation(
        api.user.sessions.revoke.mutationOptions({
            onError: (_, { targetId }) =>
                toast.error(
                    t(
                        targetId === null
                            ? 'revokeOthersFailed'
                            : 'revokeFailed',
                    ),
                ),
            onSettled: async () => {
                await refetch();
            },
            onSuccess: (_, input) =>
                toast.success(
                    t(input.targetId === null ? 'allRevoked' : 'revoked'),
                ),
        }),
    );
    useEffect(() => {
        if (error?.data?.code === 'UNAUTHORIZED') window.location.reload();
    }, [error]);
    const allRows = useMemo(() => data ?? [], [data]);
    const currentId = allRows.find((row) => row.current)?.id;
    const revoke = useCallback(
        (targetId: null | string) => {
            if (currentId) mutate({ currentId, targetId });
        },
        [currentId, mutate],
    );
    const rows = useMemo(() => {
        if (statusFilter === 'current') return allRows.filter((r) => r.current);
        return statusFilter === 'others'
            ? allRows.filter((r) => !r.current)
            : allRows;
    }, [allRows, statusFilter]);
    const hasOthers = allRows.some((r) => !r.current);
    const hasFilters = statusFilter !== 'all';
    const reset = () => setStatusFilter('all');

    type Row = (typeof allRows)[number];

    const columns = useMemo<DataTableColumn<Row>[]>(
        () => [
            {
                accessorFn: (r) => r.device.label,
                cell: ({ row }) => {
                    const { isMobile, label } = row.original.device;
                    const Icon = isMobile ? Smartphone : Monitor;
                    return (
                        <div className="flex items-center gap-2">
                            <Icon
                                aria-hidden
                                className="size-4 shrink-0 text-ink-muted"
                            />
                            <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="font-medium text-foreground">
                                    {label}
                                </span>
                                {row.original.current && (
                                    <StatusBadge tone={StatusBadgeTone.Quiet}>
                                        {t('current')}
                                    </StatusBadge>
                                )}
                            </span>
                        </div>
                    );
                },
                header: t('session'),
                id: 'session',
                meta: { isRowHeader: true },
                sortFn: sortByText(format),
            },
            {
                accessorFn: (r) => maskIp(r.ipAddress),
                cell: ({ row }) => (
                    <span className="text-ink-muted">
                        {maskIp(row.original.ipAddress) ?? <MissingValue />}
                    </span>
                ),
                header: t('ip'),
                id: 'ip',
            },
            {
                accessorFn: (r) => new Date(r.updatedAt).getTime(),
                cell: ({ row }) => (
                    <RelativeTime
                        className="text-ink-muted"
                        value={row.original.updatedAt}
                    />
                ),
                header: t('lastRefreshed'),
                id: 'updatedAt',
                meta: { kind: DataTableColumnKind.Date },
            },
            rowActionsColumn<Row>({
                actionsOf: (session) =>
                    session.current
                        ? []
                        : [
                              {
                                  confirm: {
                                      confirmLabel: t('revoke'),
                                      description: t('revokeDescription'),
                                      title: t('revokeTitle', {
                                          session: sessionLabel(session),
                                      }),
                                  },
                                  icon: LogOut,
                                  isDestructive: true,
                                  kind: RowActionKind.Select,
                                  label: t('revoke'),
                                  onSelect: () => revoke(session.id),
                              },
                          ],
                isPendingOf: () => pending,
                labelOf: sessionLabel,
            }),
        ],
        [format, pending, revoke, t],
    );

    return (
        <ToolPanel
            actions={
                hasOthers && (
                    <ConfirmDialog
                        confirmLabel={t('revoke')}
                        description={t('signOutOthersDescription')}
                        onConfirm={() => revoke(null)}
                        title={t('signOutOthersTitle')}
                    >
                        <Button disabled={pending} size="sm" variant="outline">
                            <LogOut />
                            {t('signOutOthers')}
                        </Button>
                    </ConfirmDialog>
                )
            }
            contentClassName="gap-0"
            description={t('hint')}
            title={t('title')}
        >
            <LoadedContent noun={t('activeNoun')} query={sessions}>
                <DataTable<Row>
                    columns={columns}
                    data={rows}
                    emptyState={(table) =>
                        hasFilters || hasActiveTableFilter(table) ? (
                            <NoMatchesState icon={Monitor} noun={t('noun')} />
                        ) : (
                            <EmptyState
                                icon={Monitor}
                                title={t('emptyTitle')}
                            />
                        )
                    }
                    filterPlaceholder={t('search')}
                    hasExternalFilters={hasFilters}
                    headerActions={
                        <FilterSelect
                            label={t('session')}
                            onValueChange={(v) =>
                                setStatusFilter(
                                    STATUS_VALUES.find((s) => s === v) ?? 'all',
                                )
                            }
                            options={STATUS_VALUES.filter(
                                (s) => s !== 'all',
                            ).map((s) => ({
                                label: t(`filters.${s}`),
                                value: s,
                            }))}
                            placeholder={t('filters.all')}
                            value={
                                statusFilter === 'all'
                                    ? undefined
                                    : statusFilter
                            }
                        />
                    }
                    initialSorting={[{ desc: true, id: 'updatedAt' }]}
                    isLoading={loading}
                    onResetFilters={reset}
                    rowId={(r) => r.id}
                    skeletonRows={SKELETON_ROWS}
                    totalRows={allRows.length}
                />
            </LoadedContent>
        </ToolPanel>
    );
}

function maskIp(ip: null | string | undefined): string | undefined {
    if (!ip) return undefined;
    if (ip === '::1' || ip === '127.0.0.1') return 'localhost';
    if (ip.includes(':')) {
        const groups = ip.split(':');
        const isLocalhost = groups.every(
            (g, index) =>
                /^0*$/.test(g) ||
                (index === groups.length - 1 && /^0*1$/.test(g)),
        );
        if (isLocalhost) return 'localhost';
        const match = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
        if (match?.[1]) return match[1];
    }
    return ip;
}

function sessionLabel(session: {
    device: { label: string };
    ipAddress: null | string;
}): string {
    const ip = maskIp(session.ipAddress);
    return ip === undefined
        ? session.device.label
        : `${session.device.label}, ${ip}`;
}
