import { StatStrip } from '~/components/StatStrip';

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
    return (
        <StatStrip
            items={stats.map(({ label, unit, value }) => ({
                id: label,
                label,
                value: formatMetric(unit, value),
            }))}
        />
    );
}
