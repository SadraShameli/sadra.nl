'use client';

import {
    BellOff,
    CircleAlert,
    CircleDashed,
    Info,
    TriangleAlert,
} from 'lucide-react';
import { useState } from 'react';

import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import {
    StatusBadge,
    StatusBadgeTone,
    StepList,
    StepRow,
} from '~/components/dashboard';
import { useIsPagePending } from '~/components/PendingPage';
import { Button } from '~/components/ui/button';
import { EmptyState, EmptyStateSize } from '~/components/ui/empty-state';
import InfoPopover from '~/components/ui/info-popover';
import { SkeletonText } from '~/components/ui/skeleton';
import { Link } from '~/lib/i18n/navigation';
import { useText } from '~/lib/i18n/useText';
import { AlertKind, AlertSeverity } from '~/lib/prop-accounts';

import { type AlertAction } from './alertAction';
import { type AlertGroup, groupAlertsByKind } from './AlertGroups';
import { type OverviewAlert } from './overviewModel';

const FIRST_ALERTS = 4;

const ALWAYS_SHOWN_KINDS: ReadonlySet<AlertKind> = new Set([
    AlertKind.PayoutEligible,
]);

export function AlertsCenter({
    alerts,
    pendingAlerts = FIRST_ALERTS,
}: {
    readonly alerts: readonly OverviewAlert[];
    readonly pendingAlerts?: number;
}) {
    const isPending = useIsPagePending();
    const { format, t } = useText('propOverview');
    const [areAllShown, setAreAllShown] = useState(false);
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
    const groups = groupAlertsByKind(alerts);
    const first = firstGroupsOf(groups);
    return (
        <>
            <StepList>
                {(areAllShown ? groups : first).map((group) => (
                    <AlertGroupItem group={group} key={group.kind} />
                ))}
            </StepList>
            {first.length < groups.length && (
                <Button
                    aria-expanded={areAllShown}
                    className="self-start"
                    onClick={() => {
                        setAreAllShown(!areAllShown);
                    }}
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    {areAllShown
                        ? t('alerts.showFewer')
                        : t('alerts.showAll', {
                              count: format.count(alerts.length),
                          })}
                </Button>
            )}
        </>
    );
}

export function firstGroupsOf(
    groups: readonly AlertGroup[],
): readonly AlertGroup[] {
    const isPinned = ({ kind, severity }: AlertGroup) =>
        severity === AlertSeverity.Critical || ALWAYS_SHOWN_KINDS.has(kind);
    let free = FIRST_ALERTS - groups.filter((group) => isPinned(group)).length;
    return groups.filter((group) => {
        if (isPinned(group)) return true;
        free -= 1;
        return free >= 0;
    });
}

function AlertGroupItem({ group }: { readonly group: AlertGroup }) {
    const { t } = useText('propOverview');
    const isUrgent = group.severity === AlertSeverity.Critical;
    const action = sharedActionOf(group);
    const explanations = [
        ...(group.kind === AlertKind.StaleSnapshot
            ? [t('alerts.staleBalance')]
            : []),
        ...group.disclosures,
    ];
    return (
        <StepRow
            action={
                action !== null && (
                    <Button asChild size="sm" variant="outline">
                        <Link href={action.href}>
                            {t(`alerts.action.${action.target}`)}
                        </Link>
                    </Button>
                )
            }
            detail={
                <ul className="flex flex-col gap-1">
                    {group.alerts.map((alert) => (
                        <li key={alert.key}>
                            <AlertLine alert={alert} />
                        </li>
                    ))}
                </ul>
            }
            icon={<AlertIcon severity={group.severity} />}
            title={
                <span className="inline-flex flex-wrap items-center gap-2">
                    {!isUrgent && (
                        <span className="sr-only">
                            {t(`alerts.severity.${group.severity}`)}:{' '}
                        </span>
                    )}
                    {group.kindLabel}
                    {isUrgent && (
                        <StatusBadge tone={StatusBadgeTone.Failed}>
                            {t('alerts.severity.critical')}
                        </StatusBadge>
                    )}
                    {explanations.length > 0 && (
                        <InfoPopover title={t('alerts.about')}>
                            {explanations.join(' ')}
                        </InfoPopover>
                    )}
                </span>
            }
        />
    );
}

function AlertIcon({ severity }: { readonly severity: AlertSeverity }) {
    switch (severity) {
        case AlertSeverity.Critical: {
            return <CircleAlert aria-hidden />;
        }
        case AlertSeverity.Info: {
            return <Info aria-hidden />;
        }
        case AlertSeverity.Warning: {
            return <TriangleAlert aria-hidden />;
        }
    }
}

function AlertLine({ alert }: { readonly alert: OverviewAlert }) {
    const message = sentenceOf(alert.message);
    if (alert.subjectLabel === null) return message;
    return (
        <>
            {alert.href === null ? (
                <span className="font-medium text-ink">
                    {alert.subjectLabel}
                </span>
            ) : (
                <Link
                    className="font-medium text-ink underline underline-offset-4"
                    href={alert.href}
                >
                    {alert.subjectLabel}
                </Link>
            )}
            : {message}
        </>
    );
}

function PendingAlerts({ count }: { readonly count: number }) {
    return (
        <>
            <StepList>
                {Array.from({ length: count }, (_, index) => (
                    <StepRow
                        action={
                            <Button size="sm" type="button" variant="outline">
                                <SkeletonText className="w-20" />
                            </Button>
                        }
                        detail={<SkeletonText className="w-80 max-w-full" />}
                        icon={<CircleDashed aria-hidden />}
                        key={index}
                        title={<SkeletonText className="w-40" />}
                    />
                ))}
            </StepList>
            {count === FIRST_ALERTS && (
                <Button
                    className="self-start"
                    size="sm"
                    type="button"
                    variant="outline"
                >
                    <SkeletonText className="w-28" />
                </Button>
            )}
        </>
    );
}

function sharedActionOf({ alerts }: AlertGroup): AlertAction | null {
    const [first] = alerts;
    return first !== undefined &&
        alerts.every(({ action }) => action.href === first.action.href)
        ? first.action
        : null;
}
