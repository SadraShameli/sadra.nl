'use client';

import { type ReactNode } from 'react';
import {
    Tooltip,
    type TooltipContentProps,
    type TooltipPayloadEntry,
    useChartWidth,
} from 'recharts';

import { useChart } from '~/components/ui/chart';
import { cn } from '~/lib/utilities';

import { SeriesShape, SeriesSwatch } from './series-look';

interface ChartTooltipNote {
    readonly label: string;
    readonly value: string;
}

interface ChartTooltipProperties<Row> {
    readonly axisId?: string;
    readonly labelOf: (row: Row) => ReactNode;
    readonly notesOf?: (row: Row) => readonly ChartTooltipNote[];
    readonly valueText: (value: number, key: string) => string;
}

const NARROW_CHART_PX = 440;
const ABOVE_THE_PLOT = {
    className: '-mt-2 -translate-y-full',
    position: { y: 0 },
} as const;
const RANGE_SEPARATOR = ' – ';

export function ChartTooltip<Row>(properties: ChartTooltipProperties<Row>) {
    const above = useTooltipAbove();
    return (
        <Tooltip
            axisId={properties.axisId}
            content={(tooltip: TooltipContentProps) => (
                <SeriesTooltip
                    {...properties}
                    className={above?.className}
                    entries={tooltip.active ? tooltip.payload : []}
                />
            )}
            isAnimationActive={false}
            position={above?.position}
            wrapperStyle={{ zIndex: 20 }}
        />
    );
}

export function ChartTooltipBox({
    children,
    className,
    label,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly label: ReactNode;
}) {
    return (
        <div
            className={cn(
                'grid min-w-24 gap-2 rounded-md border border-line-hover bg-surface-raised px-3 py-2.5 text-xs whitespace-nowrap text-ink-muted shadow-float',
                className,
            )}
            data-slot="chart-tooltip"
        >
            <div className="font-medium text-ink">{label}</div>
            <dl className="m-0 grid gap-1.5">{children}</dl>
        </div>
    );
}

export function ChartTooltipRow({
    label,
    swatch,
    value,
}: {
    readonly label: ReactNode;
    readonly swatch?: ReactNode;
    readonly value: ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <dt className="flex items-center gap-2">
                {swatch}
                {label}
            </dt>
            <dd className="m-0 font-medium text-ink tabular-nums">{value}</dd>
        </div>
    );
}

export function useTooltipAbove(): typeof ABOVE_THE_PLOT | undefined {
    const width = useChartWidth();
    return width !== undefined && width < NARROW_CHART_PX
        ? ABOVE_THE_PLOT
        : undefined;
}

function SeriesTooltip<Row>({
    className,
    entries,
    labelOf,
    notesOf,
    valueText,
}: ChartTooltipProperties<Row> & {
    readonly className?: string;
    readonly entries: readonly TooltipPayloadEntry[];
}) {
    const { config, patternPrefix } = useChart();
    const [first] = entries;
    if (first === undefined) return null;
    const row = first.payload as Row;
    return (
        <ChartTooltipBox className={className} label={labelOf(row)}>
            {Object.entries(config).map(([key, { label, look, shape }]) => {
                const value = valueOf(
                    entries.find(({ dataKey }) => dataKey === key)?.value,
                );
                return value.length === 0 ? null : (
                    <ChartTooltipRow
                        key={key}
                        label={label}
                        swatch={
                            <SeriesSwatch
                                look={look}
                                patternPrefix={patternPrefix}
                                shape={shape ?? SeriesShape.Line}
                            />
                        }
                        value={value
                            .map((part) => valueText(part, key))
                            .join(RANGE_SEPARATOR)}
                    />
                );
            })}
            {notesOf?.(row).map(({ label, value }) => (
                <ChartTooltipRow key={label} label={label} value={value} />
            ))}
        </ChartTooltipBox>
    );
}

function valueOf(value: unknown): readonly number[] {
    return [value].flat().filter((part) => typeof part === 'number');
}
