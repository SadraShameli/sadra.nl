'use client';

import { type ReactNode } from 'react';

import { ToolPanel } from '~/components/ToolPanel';
import { Skeleton, SkeletonText } from '~/components/ui/skeleton';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from '~/components/ui/tooltip';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import { ValueOrMissing } from './ValueOrMissing';

const MEDIAN = 'p50';
const PERCENTILES = ['p5', 'p25', MEDIAN, 'p75', 'p95'] as const;

interface PercentileBarProperties {
    description: string;
    emptyState?: ReactNode;
    formatValue: (n: number) => string;
    label: string;
    percentiles: null | PercentileFigures;
    referenceLine?: { label: string; value: number };
}

interface PercentileFigures {
    readonly p5: number;
    readonly p25: number;
    readonly p50: number;
    readonly p75: number;
    readonly p95: number;
}

export default function PercentileBar({
    description,
    emptyState,
    formatValue,
    label,
    percentiles,
    referenceLine,
}: PercentileBarProperties) {
    const { t } = useText('propTools');
    return (
        <ToolPanel
            className="app-prop-calculator__percentile-bar"
            contentClassName="gap-2"
            info={description}
            title={label}
            titleAs="h3"
        >
            {emptyState ?? (
                <>
                    {percentiles === null ? (
                        <div className="flex h-8 items-center">
                            <Skeleton className="h-4 w-full" />
                        </div>
                    ) : (
                        <PercentileRange
                            formatValue={formatValue}
                            percentiles={percentiles}
                            referenceLine={referenceLine}
                        />
                    )}

                    <div className="grid grid-cols-5 gap-1 font-mono text-xs text-muted-foreground tabular-nums">
                        {PERCENTILES.map((percentile) => (
                            <div key={percentile}>
                                <div className="type-micro">
                                    {percentile.toUpperCase()}
                                </div>
                                <div
                                    className={cn(
                                        'text-foreground',
                                        percentile === MEDIAN &&
                                            'font-semibold',
                                    )}
                                >
                                    {percentiles === null ? (
                                        <SkeletonText className="w-10" />
                                    ) : (
                                        <ValueOrMissing
                                            reason={t(
                                                'missingReason.simulatedFinite',
                                            )}
                                            value={formatValue(
                                                percentiles[percentile],
                                            )}
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </ToolPanel>
    );
}

function PercentileRange({
    formatValue,
    percentiles: { p5, p25, p50, p75, p95 },
    referenceLine,
}: Pick<PercentileBarProperties, 'formatValue' | 'referenceLine'> & {
    percentiles: PercentileFigures;
}) {
    const rangeMin = Math.min(p5, referenceLine?.value ?? p5);
    const rangeMax = Math.max(p95, referenceLine?.value ?? p95);
    const span = Math.max(1, rangeMax - rangeMin);
    const pct = (v: number) => ((v - rangeMin) / span) * 100;

    return (
        <div className="relative h-8">
            <div
                className="absolute top-1/2 h-px -translate-y-1/2 bg-border"
                style={{
                    left: `${pct(p5)}%`,
                    width: `${pct(p95) - pct(p5)}%`,
                }}
            />
            {[p5, p95].map((v, index) => (
                <div
                    className="absolute top-1/4 h-1/2 w-px bg-border"
                    key={index}
                    style={{ left: `${pct(v)}%` }}
                />
            ))}
            <div
                className="absolute top-1/4 h-1/2 rounded-sm bg-primary/30"
                style={{
                    left: `${pct(p25)}%`,
                    width: `${pct(p75) - pct(p25)}%`,
                }}
            />
            <div
                className="absolute top-1/4 h-1/2 w-0.5 rounded-full bg-primary"
                style={{ left: `${pct(p50)}%` }}
            />
            {referenceLine && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <div
                            className="absolute top-0 h-full w-px border-l border-dashed border-ink-muted"
                            style={{
                                left: `${pct(referenceLine.value)}%`,
                            }}
                        />
                    </TooltipTrigger>
                    <TooltipContent>
                        {referenceLine.label}:{' '}
                        {formatValue(referenceLine.value)}
                    </TooltipContent>
                </Tooltip>
            )}
        </div>
    );
}
