'use client';

import { type ReactNode, type Ref, useLayoutEffect, useRef } from 'react';
import {
    Tooltip,
    type TooltipContentProps,
    type TooltipPayloadEntry,
    useChartWidth,
} from 'recharts';

import { useChart } from '~/components/ui/chart';
import { useLocaleFormat } from '~/lib/i18n/useText';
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
const BELOW_TOP_BAR = 19;
const GAP_PX = 8;
const TOP_BAR_SELECTOR = '.app-dashboard__topbar';
const ABOVE_THE_PLOT = {
    className: '-mt-2 -translate-y-full',
    position: { y: 0 },
} as const;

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
            wrapperStyle={{ zIndex: BELOW_TOP_BAR }}
        />
    );
}

export function ChartTooltipBox({
    children,
    className,
    label,
    ref,
}: {
    readonly children: ReactNode;
    readonly className?: string;
    readonly label: ReactNode;
    readonly ref?: Ref<HTMLDivElement>;
}) {
    return (
        <div
            className={cn(
                'relative grid min-w-24 gap-2 rounded-md border border-line-hover bg-surface-raised px-3 py-2.5 text-xs whitespace-nowrap text-ink-muted shadow-float',
                className,
            )}
            data-slot="chart-tooltip"
            ref={ref}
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

function keepBelowTopBar(box: HTMLElement | null): void {
    if (box === null) return;
    box.style.top = '';
    const barBottom =
        document.querySelector(TOP_BAR_SELECTOR)?.getBoundingClientRect()
            .bottom ?? 0;
    const hidden = barBottom + GAP_PX - box.getBoundingClientRect().top;
    if (hidden > 0) box.style.top = `${String(hidden)}px`;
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
    const box = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => keepBelowTopBar(box.current));
    const format = useLocaleFormat();
    const [first] = entries;
    if (first === undefined) return null;
    const row = first.payload as Row;
    return (
        <ChartTooltipBox className={className} label={labelOf(row)} ref={box}>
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
                            .reduce(format.range)}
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
