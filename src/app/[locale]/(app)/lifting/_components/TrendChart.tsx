'use client';

import dynamic from 'next/dynamic';

import { Skeleton } from '~/components/ui/skeleton';

export const TrendChart = dynamic(
    () => import('~/components/ui/chart/area-chart-new'),
    { loading: () => <Skeleton className="h-48 w-full" /> },
);
