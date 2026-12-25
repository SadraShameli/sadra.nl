'use client';

import { type ComponentProps, useMemo } from 'react';

import { ChartSize } from '~/components/ChartSkeleton';
import { HistogramChart } from '~/components/ui/chart/histogram-chart';
import { roundBins } from '~/components/ui/chart/round-bins';

import { ChartEmptyState } from './ChartEmptyState';

interface HistogramChartViewProperties extends Omit<
    ComponentProps<typeof HistogramChart>,
    'bins' | 'size'
> {
    readonly emptyMessage: string;
    readonly hasWholeEdges?: boolean;
    readonly maxBins?: number;
    readonly values: readonly number[];
}

export default function HistogramChartView({
    emptyMessage,
    hasWholeEdges = false,
    isDiscrete = false,
    marks,
    maxBins,
    values,
    ...properties
}: HistogramChartViewProperties) {
    const bins = useMemo(
        () =>
            roundBins(values, {
                including: marks?.map(({ at }) => at),
                isWhole: hasWholeEdges || isDiscrete,
                maxBins,
            }),
        [hasWholeEdges, isDiscrete, marks, maxBins, values],
    );
    return bins.length === 0 ? (
        <ChartEmptyState size={ChartSize.Tall} title={emptyMessage} />
    ) : (
        <HistogramChart
            {...properties}
            bins={bins}
            isDiscrete={isDiscrete}
            marks={marks}
            size={ChartSize.Tall}
        />
    );
}
