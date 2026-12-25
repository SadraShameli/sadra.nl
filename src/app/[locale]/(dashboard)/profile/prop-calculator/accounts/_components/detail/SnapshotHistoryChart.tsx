'use client';

import { useMemo } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { dayTime } from '~/components/ui/chart/time-axis';
import TimeLineChart from '~/components/ui/chart/time-line-chart';
import { useText } from '~/lib/i18n/useText';

import { type SnapshotSeries } from './snapshotSeries';

export function SnapshotHistoryChart({
    series,
}: {
    readonly series: SnapshotSeries;
}) {
    const { format, t } = useText('propAccountDetail');
    const points = useMemo(
        () =>
            series.points.map(({ asOf, balance }) => ({
                at: dayTime(asOf),
                value: balance,
            })),
        [series.points],
    );
    return (
        <TimeLineChart
            aria-label={t('state.history.balanceHistory')}
            className="app-prop-accounts__snapshot-chart"
            label={t('state.history.balance')}
            marks={{
                label: t('state.history.event'),
                times: series.markers.map(({ on }) => dayTime(on)),
            }}
            points={points}
            role="group"
            size={ChartSize.Compact}
            tickTextOf={(scale) => currencyTicks(format, scale)}
            valueText={(value) => format.currency(value, 2)}
        />
    );
}
