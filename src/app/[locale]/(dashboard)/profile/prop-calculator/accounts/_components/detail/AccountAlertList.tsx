import { CircleAlert, Info, TriangleAlert } from 'lucide-react';

import { type OverviewAlert } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/overview/overviewModel';
import { sentenceOf } from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/sentenceText';
import { StepList, StepRow } from '~/components/dashboard';
import { AlertSeverity } from '~/lib/prop-accounts';

const SEVERITY_ICON = {
    [AlertSeverity.Critical]: CircleAlert,
    [AlertSeverity.Info]: Info,
    [AlertSeverity.Warning]: TriangleAlert,
} as const;

export function AccountAlertList({
    alerts,
}: {
    readonly alerts: readonly OverviewAlert[];
}) {
    return (
        <StepList>
            {alerts.map((alert) => {
                const Icon = SEVERITY_ICON[alert.severity];
                return (
                    <StepRow
                        detail={[alert.message, ...alert.disclosures]
                            .map((sentence) => sentenceOf(sentence))
                            .join(' ')}
                        icon={<Icon aria-hidden />}
                        key={alert.key}
                        title={alert.kindLabel}
                    />
                );
            })}
        </StepList>
    );
}
