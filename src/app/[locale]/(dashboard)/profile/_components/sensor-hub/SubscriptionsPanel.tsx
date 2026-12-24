'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Activity,
    AlertTriangle,
    Bell,
    BellOff,
    Cpu,
    type LucideIcon,
    MapPin,
    Mic,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { toast } from 'sonner';

import {
    MutedCell,
    PrimaryCell,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { LoadedContent } from '~/components/LoadedContent';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { useLocaleFormat } from '~/lib/i18n/useText';
import { EVENT_TYPES, type EventType } from '~/lib/notify/types';
import { useTRPC } from '~/trpc/react';

import { NoItemAction } from './NewItemAction';

const ICONS: Record<EventType, LucideIcon> = {
    device_created: Cpu,
    location_created: MapPin,
    loudness_alert: AlertTriangle,
    reading_created: Activity,
    recording_created: Mic,
};

export function SubscriptionsPanel() {
    type SubscriptionRow = { enabled: boolean; eventType: EventType };
    const t = useTranslations('sensorHub.subscriptions');
    const format = useLocaleFormat();
    const api = useTRPC();
    const queryClient = useQueryClient();
    const prefs = useQuery(api.user.notification.getMyPrefs.queryOptions());
    const notificationPrefMutation = useMutation(
        api.user.notification.setPref.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async (_data, variables) => {
                const event = t(`events.${variables.eventType}`);
                toast.success(
                    t(variables.enabled ? 'subscribed' : 'unsubscribed', {
                        event,
                    }),
                );
                await queryClient.invalidateQueries(
                    api.user.notification.getMyPrefs.pathFilter(),
                );
            },
        }),
    );

    const rows = useMemo<SubscriptionRow[]>(
        () =>
            EVENT_TYPES.map((eventType) => ({
                enabled: prefs.data?.[eventType] ?? false,
                eventType,
            })),
        [prefs.data],
    );

    const columns = useMemo<DataTableColumn<SubscriptionRow>[]>(
        () => [
            {
                accessorFn: (row) => t(`events.${row.eventType}`),
                cell: ({ row }) => {
                    const Icon = ICONS[row.original.eventType];
                    return (
                        <span className="flex items-center gap-2">
                            <Icon className="size-4 text-muted-foreground" />
                            <PrimaryCell>
                                {t(`events.${row.original.eventType}`)}
                            </PrimaryCell>
                        </span>
                    );
                },
                header: t('event'),
                id: 'event',
                meta: { isRowHeader: true },
                sortFn: sortByText(format),
            },
            {
                cell: ({ row }) => (
                    <MutedCell>
                        {t(row.original.enabled ? 'on' : 'off')}
                    </MutedCell>
                ),
                enableSorting: false,
                header: t('email'),
                id: 'email',
            },
            {
                cell: ({ row }) => (
                    <MutedCell>
                        {t(`triggers.${row.original.eventType}`)}
                    </MutedCell>
                ),
                enableSorting: false,
                header: t('sent'),
                id: 'description',
            },
            rowActionsColumn<SubscriptionRow>({
                actionsOf: (subscription) => [
                    {
                        icon: subscription.enabled ? BellOff : Bell,
                        kind: RowActionKind.Select,
                        label: t(
                            subscription.enabled ? 'unsubscribe' : 'subscribe',
                        ),
                        onSelect: () =>
                            notificationPrefMutation.mutate({
                                enabled: !subscription.enabled,
                                eventType: subscription.eventType,
                            }),
                    },
                ],
                isPendingOf: () => notificationPrefMutation.isPending,
                labelOf: (subscription) =>
                    t(`events.${subscription.eventType}`),
            }),
        ],
        [format, notificationPrefMutation, t],
    );

    return (
        <>
            <NoItemAction />
            <LoadedContent noun={t('noun')} query={prefs}>
                <DataTable
                    columns={columns}
                    data={rows}
                    isLoading={prefs.isPending}
                    rowId={(r) => r.eventType}
                    skeletonRows={EVENT_TYPES.length}
                />
            </LoadedContent>
        </>
    );
}
