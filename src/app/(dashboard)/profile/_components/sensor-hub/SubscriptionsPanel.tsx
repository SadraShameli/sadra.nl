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
import { useMemo } from 'react';
import { toast } from 'sonner';

import { LoadErrorNotice } from '~/app/(dashboard)/profile/_components/LoadErrorNotice';
import {
    MutedCell,
    PrimaryCell,
} from '~/app/(dashboard)/profile/_components/ProfileTable';
import { RowActionKind, rowActionsColumn } from '~/components/RowActionsMenu';
import { DataTable, type DataTableColumn } from '~/components/ui/data-table';
import { EVENT_LABELS, EVENT_TYPES, type EventType } from '~/lib/notify/types';
import { useTRPC } from '~/trpc/react';

const ICONS: Record<EventType, LucideIcon> = {
    device_created: Cpu,
    location_created: MapPin,
    loudness_alert: AlertTriangle,
    reading_created: Activity,
    recording_created: Mic,
};

const DESCRIPTIONS: Record<EventType, string> = {
    device_created: 'When a new device is registered.',
    location_created: 'When a new location is created.',
    loudness_alert: 'When a reading exceeds the device loudness threshold.',
    reading_created: 'When any sensor reading is recorded.',
    recording_created: 'When a new audio recording is uploaded.',
};

export function SubscriptionsPanel() {
    type SubscriptionRow = { enabled: boolean; eventType: EventType };
    const api = useTRPC();
    const queryClient = useQueryClient();
    const prefs = useQuery(api.user.notification.getMyPrefs.queryOptions());
    const notificationPrefMutation = useMutation(
        api.user.notification.setPref.mutationOptions({
            onError: (error) => toast.error(error.message),
            onSuccess: async (_data, variables) => {
                const label = EVENT_LABELS[variables.eventType];
                toast.success(
                    variables.enabled
                        ? `Subscribed to “${label}”`
                        : `Unsubscribed from “${label}”`,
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
                accessorFn: (row) => EVENT_LABELS[row.eventType],
                cell: ({ row }) => {
                    const Icon = ICONS[row.original.eventType];
                    return (
                        <span className="flex items-center gap-2">
                            <Icon className="size-4 text-muted-foreground" />
                            <PrimaryCell>
                                {EVENT_LABELS[row.original.eventType]}
                            </PrimaryCell>
                        </span>
                    );
                },
                header: 'Event',
                id: 'event',
                meta: { isRowHeader: true },
            },
            {
                cell: ({ row }) => (
                    <MutedCell>{row.original.enabled ? 'On' : 'Off'}</MutedCell>
                ),
                enableSorting: false,
                header: 'Email',
                id: 'email',
            },
            {
                cell: ({ row }) => (
                    <MutedCell>
                        {DESCRIPTIONS[row.original.eventType]}
                    </MutedCell>
                ),
                enableSorting: false,
                header: 'Sent',
                id: 'description',
            },
            rowActionsColumn<SubscriptionRow>({
                actionsOf: (subscription) => [
                    {
                        icon: subscription.enabled ? BellOff : Bell,
                        kind: RowActionKind.Select,
                        label: subscription.enabled
                            ? 'Unsubscribe'
                            : 'Subscribe',
                        onSelect: () =>
                            notificationPrefMutation.mutate({
                                enabled: !subscription.enabled,
                                eventType: subscription.eventType,
                            }),
                    },
                ],
                isPendingOf: () => notificationPrefMutation.isPending,
                labelOf: (subscription) => EVENT_LABELS[subscription.eventType],
            }),
        ],
        [notificationPrefMutation],
    );

    if (prefs.isError)
        return (
            <LoadErrorNotice
                noun="email subscriptions"
                onRetry={() => void prefs.refetch()}
            />
        );

    return (
        <DataTable
            columns={columns}
            data={rows}
            isFlat
            isLoading={prefs.isLoading}
            pageSize={null}
            rowId={(r) => r.eventType}
            skeletonRows={EVENT_TYPES.length}
        />
    );
}
