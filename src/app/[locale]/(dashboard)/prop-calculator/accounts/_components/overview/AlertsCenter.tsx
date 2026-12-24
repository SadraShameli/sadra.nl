import { BellOff, CircleAlert, Info, TriangleAlert } from 'lucide-react';

import { PanelSubheading } from '~/components/PanelSubheading';
import { Badge } from '~/components/ui/badge';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import { useText } from '~/lib/i18n/useText';
import { AlertSeverity } from '~/lib/prop-accounts';

import { type AlertGroup, groupAlertsByKind } from './AlertGroups';
import { AlertSubjectLabel, AlertSubjectsTable } from './AlertSubjectsTable';
import { type OverviewAlert } from './overviewModel';

export function AlertsCenter({
    alerts,
}: {
    readonly alerts: readonly OverviewAlert[];
}) {
    const { t } = useText('propOverview');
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
