'use client';

import * as React from 'react';
import * as RechartsPrimitive from 'recharts';

import { CHART_SIZE_CLASS, ChartSize } from '~/components/ChartSkeleton';
import {
    type SeriesLook,
    SeriesPatterns,
    SeriesShape,
    SeriesSwatch,
} from '~/components/ui/chart/series-look';
import { cn } from '~/lib/utilities';

export type ChartConfig = Readonly<Record<string, ChartSeries>>;

export interface ChartSeries {
    readonly isOutsideLegend?: boolean;
    readonly label: string;
    readonly look: SeriesLook;
    readonly shape?: SeriesShape;
}

type ChartContextProperties = {
    readonly config: ChartConfig;
    readonly patternPrefix: string;
};

const ChartContext = React.createContext<ChartContextProperties | null>(null);

export function useChart() {
    const context = React.useContext(ChartContext);

    if (!context) {
        throw new Error('useChart must be used within a <ChartContainer />');
    }

    return context;
}

const INITIAL_DIMENSION = { height: 200, width: 320 } as const;

const FRAME_CLASS = 'flex w-full min-w-0 flex-col gap-2 text-xs text-ink-muted';

const PLOT_CLASS =
    'relative flex min-h-0 w-full flex-1 justify-center [&_.recharts-cartesian-axis-tick-value]:fill-ink-muted! [&_.recharts-cartesian-grid_line[stroke="#ccc"]]:stroke-line-strong [&_.recharts-curve.recharts-tooltip-cursor]:stroke-line-hover [&_.recharts-layer]:outline-none [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-surface-high [&_.recharts-rectangle.recharts-tooltip-cursor]:stroke-none [&_.recharts-sector]:outline-none [&_.recharts-surface]:overflow-visible [&_.recharts-surface]:outline-none';

type ChartContainerProperties = React.ComponentProps<'div'> & {
    readonly children: React.ComponentProps<
        typeof RechartsPrimitive.ResponsiveContainer
    >['children'];
    readonly config: ChartConfig;
    readonly hasLegend?: boolean;
    readonly size?: ChartSize;
    readonly xAxisLabel?: string;
    readonly yAxisLabel?: string;
};

export function ChartContainer({
    children,
    className,
    config,
    hasLegend = true,
    size = ChartSize.Standard,
    xAxisLabel,
    yAxisLabel,
    ...properties
}: ChartContainerProperties) {
    const patternPrefix = `chart-${React.useId().replaceAll(':', '')}`;
    const context = React.useMemo(
        () => ({ config, patternPrefix }),
        [config, patternPrefix],
    );
    const named = Object.entries(config).filter(
        ([, series]) => series.isOutsideLegend !== true,
    );
    return (
        <ChartContext.Provider value={context}>
            <div
                className={cn(FRAME_CLASS, CHART_SIZE_CLASS[size], className)}
                data-slot="chart"
                {...properties}
            >
                <SeriesPatterns prefix={patternPrefix} />
                <ChartHeader yAxisLabel={yAxisLabel}>
                    {hasLegend && named.length > 1 && (
                        <ul
                            className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0"
                            data-slot="chart-legend"
                        >
                            {named.map(([key, series]) => (
                                <li
                                    className="flex items-center gap-1.5"
                                    key={key}
                                >
                                    <SeriesSwatch
                                        look={series.look}
                                        patternPrefix={patternPrefix}
                                        shape={series.shape ?? SeriesShape.Line}
                                    />
                                    {series.label}
                                </li>
                            ))}
                        </ul>
                    )}
                </ChartHeader>
                <div className={PLOT_CLASS} data-slot="chart-plot">
                    <RechartsPrimitive.ResponsiveContainer
                        height="100%"
                        initialDimension={INITIAL_DIMENSION}
                        minHeight={0}
                        minWidth={0}
                        width="100%"
                    >
                        {children}
                    </RechartsPrimitive.ResponsiveContainer>
                </div>
                <ChartXAxisLabel>{xAxisLabel}</ChartXAxisLabel>
            </div>
        </ChartContext.Provider>
    );
}

export function ChartPlaceholderFrame({
    children,
    size = ChartSize.Standard,
    xAxisLabel,
    yAxisLabel,
}: {
    readonly children: React.ReactNode;
    readonly size?: ChartSize;
    readonly xAxisLabel?: string;
    readonly yAxisLabel?: string;
}) {
    return (
        <div
            aria-busy="true"
            className={cn(FRAME_CLASS, CHART_SIZE_CLASS[size])}
            data-slot="chart"
        >
            <ChartHeader yAxisLabel={yAxisLabel} />
            {children}
            <ChartXAxisLabel>{xAxisLabel}</ChartXAxisLabel>
        </div>
    );
}

function ChartHeader({
    children,
    yAxisLabel,
}: {
    readonly children?: React.ReactNode;
    readonly yAxisLabel?: string;
}) {
    return children || yAxisLabel !== undefined ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            {children}
            {yAxisLabel !== undefined && (
                <span className="ml-auto text-right">{yAxisLabel}</span>
            )}
        </div>
    ) : null;
}

function ChartXAxisLabel({ children }: { readonly children?: string }) {
    return children === undefined ? null : (
        <span className="text-center" data-slot="chart-x-label">
            {children}
        </span>
    );
}
