'use client';

import dynamic from 'next/dynamic';

import { ChartSkeleton } from '~/components/ChartSkeleton';

export const WeeklyVolumeChart = dynamic(() => import('./WeeklyVolumeBars'), {
    loading: () => <ChartSkeleton />,
});
