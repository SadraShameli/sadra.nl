import { StatStrip } from '~/components/StatStrip';
import { useText } from '~/lib/i18n/useText';

import { formatMetric, type MetricUnit } from './AccountingChart';

export interface AccountingStat {
    readonly label: string;
    readonly unit: MetricUnit;
    readonly value: null | number;
}

export function AccountingStats({
    stats,
}: {
    readonly stats: readonly AccountingStat[];
}) {
    const text = useText('accounting.visualizations.chart');
    return (
        <StatStrip
            items={stats.map(({ label, unit, value }) => ({
                id: label,
                label,
                value: formatMetric(text, unit, value),
            }))}
        />
    );
}
