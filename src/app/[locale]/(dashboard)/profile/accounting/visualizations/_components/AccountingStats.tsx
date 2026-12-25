import { type ReactNode } from 'react';

import { StatStrip } from '~/components/StatStrip';

import { type MetricUnit, MetricValue } from './MetricValue';

export interface AccountingStat {
    readonly info?: ReactNode;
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
            items={stats.map(({ info, label, unit, value }) => ({
                id: label,
                info,
                label,
                value: <MetricValue unit={unit} value={value} />,
            }))}
        />
    );
}
