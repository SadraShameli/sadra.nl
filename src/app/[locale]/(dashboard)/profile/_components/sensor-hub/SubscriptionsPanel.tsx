'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    Activity,
    AlertTriangle,
    Cpu,
    type LucideIcon,
    MapPin,
    Mic,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { toast } from 'sonner';

import {
    PrimaryCell,
    sortByText,
} from '~/app/[locale]/(dashboard)/profile/_components/ProfileTable';
import { LoadedContent } from '~/components/LoadedContent';
import {
    DataTable,
    DataTableAlign,
    type DataTableColumn,
    DataTableSubject,
} from '~/components/ui/data-table';
import { Switch } from '~/components/ui/switch';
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

    const saving = notificationPrefMutation.isPending
        ? notificationPrefMutation.variables
        : undefined;

    const rows = useMemo<SubscriptionRow[]>(
        () =>
            EVENT_TYPES.map((eventType) => ({
                enabled:
                    (saving?.eventType === eventType
                        ? saving.enabled
                        : prefs.data?.[eventType]) ?? false,
                eventType,
            })),
        [prefs.data, saving],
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
                accessorFn: (row) => t(row.enabled ? 'on' : 'off'),
                cell: ({ row }) => (
                    <Switch
                        aria-label={t('switchLabel', {
                            event: t(`events.${row.original.eventType}`),
                        })}
                        checked={row.original.enabled}
                        className="relative before:absolute before:-inset-x-1 before:-inset-y-2.5 max-md:my-0.5"
                        disabled={notificationPrefMutation.isPending}
                        onCheckedChange={(enabled) =>
                            notificationPrefMutation.mutate({
                                enabled,
                                eventType: row.original.eventType,
                            })
                        }
                    />
                ),
                header: t('email'),
                id: 'email',
                meta: { align: DataTableAlign.End },
            },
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
                    initialSorting={[{ desc: false, id: 'event' }]}
                    isLoading={prefs.isPending}
                    rowId={(r) => r.eventType}
                    searchSubject={DataTableSubject.Subscriptions}
                    skeletonRows={EVENT_TYPES.length}
                />
            </LoadedContent>
        </>
    );
}
