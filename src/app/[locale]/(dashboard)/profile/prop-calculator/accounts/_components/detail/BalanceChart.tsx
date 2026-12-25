'use client';

import { useMemo } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { currencyTicks } from '~/components/ui/chart/tick-text';
import { dayTime } from '~/components/ui/chart/time-axis';
import TimeLineChart from '~/components/ui/chart/time-line-chart';
import { useText } from '~/lib/i18n/useText';

import { type BalancePoint } from './balancePoints';

export function BalanceChart({
    points,
}: {
    readonly points: readonly BalancePoint[];
}) {
    const { format, t } = useText('propAccountDetail');
    const chartPoints = useMemo(
        () =>
            points.map(({ asOf, balance, limit }) => ({
                at: dayTime(asOf),
                limit,
                value: balance,
            })),
        [points],
    );
    return (
        <TimeLineChart
            aria-label={t('state.history.balanceHistory')}
            className="app-prop-accounts__snapshot-chart"
            label={t('state.history.balance')}
            limitLabel={
                points.some(({ limit }) => limit !== null)
                    ? t('state.floor')
                    : undefined
            }
            points={chartPoints}
            role="group"
            size={ChartSize.Compact}
            tickTextOf={(scale) => currencyTicks(format, scale)}
            valueText={(value) => format.currency(value, 2)}
        />
    );
}
