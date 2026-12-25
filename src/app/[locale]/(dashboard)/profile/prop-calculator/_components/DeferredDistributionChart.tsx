'use client';

import { type ComponentProps, lazy } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { NearViewport } from '~/components/NearViewport';

import { PlotPlaceholder } from './charts/PlotPlaceholder';
import { PRINT_READY_AFTER_MS } from './printReady';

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
    const placeholder = (
        <PlotPlaceholder
            size={ChartSize.Compact}
            xAxisLabel={properties.caption}
        />
    );
    return (
        <NearViewport
            fallback={placeholder}
            idleAfterMs={PRINT_READY_AFTER_MS}
            margin={NEAR_PX}
        >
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
