'use client';

import dynamic from 'next/dynamic';

import { ChartSkeleton } from '~/components/ChartSkeleton';

export const TrendChart = dynamic(
    () => import('~/components/ui/chart/time-line-chart'),
    { loading: () => <ChartSkeleton /> },
);
