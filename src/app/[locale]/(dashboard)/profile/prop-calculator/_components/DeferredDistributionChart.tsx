'use client';

import { type ComponentProps, lazy } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { NearViewport } from '~/components/NearViewport';
import { useText } from '~/lib/i18n/useText';

import { PlotPlaceholder } from './charts/PlotPlaceholder';

const DistributionChart = lazy(
    () => import('./AccountsPassedDistributionChart'),
);

const NEAR_PX = 240;

type DistributionChartProperties = ComponentProps<typeof DistributionChart>;

export function DeferredDistributionChart({
    distribution,
    ...properties
}: Omit<DistributionChartProperties, 'distribution'> & {
    distribution: DistributionChartProperties['distribution'] | null;
}) {
    const { t } = useText('propTools');
    const placeholder = (
        <PlotPlaceholder
            size={ChartSize.Compact}
            xAxisLabel={properties.caption ?? t('accountsPassedChart.caption')}
        />
    );
    return (
        <NearViewport fallback={placeholder} margin={NEAR_PX}>
            {distribution === null ? (
                placeholder
            ) : (
                <DistributionChart
                    distribution={distribution}
                    {...properties}
                />
            )}
        </NearViewport>
    );
}
