'use client';

import { type ComponentProps, lazy } from 'react';

import { ChartSize, ChartSkeleton } from '~/components/ChartSkeleton';
import { NearViewport } from '~/components/NearViewport';

const DistributionChart = lazy(
    () => import('./AccountsPassedDistributionChart'),
);

export function DeferredDistributionChart(
    properties: ComponentProps<typeof DistributionChart>,
) {
    return (
        <NearViewport
            fallback={<ChartSkeleton size={ChartSize.Compact} />}
            margin={240}
        >
            <DistributionChart {...properties} />
        </NearViewport>
    );
}
