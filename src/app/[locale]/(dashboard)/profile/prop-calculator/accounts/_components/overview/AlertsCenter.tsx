import {
    BellOff,
    CircleAlert,
    CircleDashed,
    Info,
    TriangleAlert,
} from 'lucide-react';

import { PanelSubheading } from '~/components/PanelSubheading';
import { useIsPagePending } from '~/components/PendingPage';
import { Badge } from '~/components/ui/badge';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { AlertSeverity } from '~/lib/prop-accounts';

import { type AlertGroup, groupAlertsByKind } from './AlertGroups';
import { AlertSubjectLabel, AlertSubjectsTable } from './AlertSubjectsTable';
import { type OverviewAlert } from './overviewModel';

const PENDING_ALERTS = 3;

export function AlertsCenter({
    alerts,
    pendingAlerts = PENDING_ALERTS,
}: {
    readonly alerts: readonly OverviewAlert[];
    readonly pendingAlerts?: number;
}) {
    const isPending = useIsPagePending();
    const { t } = useText('propOverview');
    if (isPending) return <PendingAlerts count={pendingAlerts} />;
    if (alerts.length === 0) {
        return (
            <EmptyState
                icon={BellOff}
                size={EmptyStateSize.Compact}
                title={t('alerts.emptyTitle')}
            />
        );
    }
    return (
        <ul className="flex flex-col divide-y divide-border rounded-lg border">
            {groupAlertsByKind(alerts).map((group) => (
                <li key={group.kind}>
                    <AlertGroupItem group={group} />
                </li>
            ))}
        </ul>
    );
}

function AlertGroupItem({ group }: { readonly group: AlertGroup }) {
    const { t } = useText('propOverview');
    const [single] = group.alerts;
    return (
        <section className="flex flex-col gap-3 p-3">
            <header className="flex items-center gap-3">
                <AlertIcon severity={group.severity} />
                <PanelSubheading className="min-w-0 flex-1">
                    {group.kindLabel}
                </PanelSubheading>
                <Badge className="tabular-nums">
                    {t(`alerts.severityCount.${group.severity}`, {
                        count: group.alerts.length,
                    })}
                </Badge>
            </header>
            {single !== undefined && group.alerts.length === 1 ? (
                <div className="flex flex-col gap-0.5 pl-7 text-sm">
                    <AlertSubjectLabel alert={single} />
                    <p className="text-xs text-muted-foreground">
                        {single.message}
                    </p>
                </div>
            ) : (
                <AlertSubjectsTable alerts={group.alerts} />
            )}
            {group.disclosures.map((disclosure) => (
                <p
                    className="pl-7 text-xs text-muted-foreground"
                    key={disclosure}
                >
                    {disclosure}
                </p>
            ))}
        </section>
    );
}

function AlertIcon({ severity }: { readonly severity: AlertSeverity }) {
    const className = 'size-4 shrink-0';
    switch (severity) {
        case AlertSeverity.Critical: {
            return <CircleAlert aria-hidden className={className} />;
        }
        case AlertSeverity.Info: {
            return <Info aria-hidden className={className} />;
        }
        case AlertSeverity.Warning: {
            return <TriangleAlert aria-hidden className={className} />;
        }
    }
}

function PendingAlerts({ count }: { readonly count: number }) {
    return (
        <ul className="flex flex-col divide-y divide-border rounded-lg border">
            {Array.from({ length: count }, (_, index) => (
                <li className="flex flex-col gap-3 p-3" key={index}>
                    <div className="flex items-center gap-3">
                        <CircleDashed aria-hidden className="size-4 shrink-0" />
                        <PanelSubheading className="min-w-0 flex-1">
                            <SkeletonText className="w-36" />
                        </PanelSubheading>
                        <Badge>
                            <SkeletonText className="w-12" />
                        </Badge>
                    </div>
                    <div className="flex flex-col gap-0.5 pl-7 text-sm">
                        <span>
                            <SkeletonText className="w-32" />
                        </span>
                        <p className="text-xs">
                            <SkeletonText className="w-80" />
                        </p>
                    </div>
                </li>
            ))}
        </ul>
    );
}
