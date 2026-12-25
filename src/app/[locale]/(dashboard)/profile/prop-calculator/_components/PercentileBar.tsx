'use client';

import { type ReactNode } from 'react';

import { ToolPanel } from '~/components/ToolPanel';
import { SkeletonText } from '~/components/ui/skeleton';
import { useText } from '~/lib/i18n/useText';
import { cn } from '~/lib/utilities';

import { spreadPositions } from './spreadPositions';
import { ValueOrMissing } from './ValueOrMissing';

const MEDIAN = 'p50';
const LABELS_ABOVE = ['p25', 'p75'] as const;
const LABELS_BELOW = ['p5', MEDIAN, 'p95'] as const;
const LABEL_GAP = 20;
const LEADER_HEIGHT = 8;
const PENDING_FIGURES: PercentileFigures = {
    p5: 0,
    p25: 25,
    p50: 50,
    p75: 75,
    p95: 100,
};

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

type PercentileName = keyof PercentileFigures;

interface PercentileRowProperties {
    readonly names: readonly PercentileName[];
    readonly pointOf: (name: PercentileName) => number;
    readonly side: 'above' | 'below';
    readonly valueOf: (name: PercentileName) => ReactNode;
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
    const figures = percentiles ?? PENDING_FIGURES;
    const reference = percentiles === null ? undefined : referenceLine?.value;
    const start = Math.min(figures.p5, reference ?? figures.p5);
    const span = Math.max(
        1,
        Math.max(figures.p95, reference ?? figures.p95) - start,
    );
    const positionOf = (value: number) => ((value - start) / span) * 100;
    const pointOf = (name: PercentileName) => positionOf(figures[name]);
    const valueOf = (name: PercentileName) =>
        percentiles === null ? (
            <SkeletonText className="w-10" />
        ) : (
            <ValueOrMissing
                reason={t('missingReason.simulatedFinite')}
                value={formatValue(percentiles[name])}
            />
        );
    return (
        <ToolPanel
            className="app-prop-calculator__percentile-bar"
            contentClassName="gap-3"
            info={description}
            title={label}
            titleAs="h3"
        >
            {emptyState ?? (
                <>
                    <div className="px-8 text-xs tabular-nums">
                        <PercentileLabels
                            names={LABELS_ABOVE}
                            pointOf={pointOf}
                            side="above"
                            valueOf={valueOf}
                        />
                        <div className="relative h-6">
                            <div className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
                            <div
                                className={cn(
                                    'absolute inset-y-1 rounded-sm bg-primary/30',
                                    percentiles === null && 'animate-pulse',
                                )}
                                style={{
                                    left: `${pointOf('p25')}%`,
                                    width: `${pointOf('p75') - pointOf('p25')}%`,
                                }}
                            />
                            {(['p5', 'p95'] as const).map((name) => (
                                <div
                                    className="absolute inset-y-1 w-px -translate-x-1/2 bg-ink-muted"
                                    data-percentile={name}
                                    key={name}
                                    style={{ left: `${pointOf(name)}%` }}
                                />
                            ))}
                            <div
                                className="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-primary"
                                data-percentile={MEDIAN}
                                style={{ left: `${pointOf(MEDIAN)}%` }}
                            />
                            {reference === undefined ? null : (
                                <div
                                    className="absolute inset-y-0 border-l border-dashed border-ink-muted"
                                    data-reference-line
                                    style={{
                                        left: `${positionOf(reference)}%`,
                                    }}
                                />
                            )}
                        </div>
                        <PercentileLabels
                            names={LABELS_BELOW}
                            pointOf={pointOf}
                            side="below"
                            valueOf={valueOf}
                        />
                    </div>
                    {referenceLine === undefined ? null : (
                        <p className="m-0 flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                            <span
                                aria-hidden
                                className="h-4 border-l border-dashed border-ink-muted"
                            />
                            {`${referenceLine.label}: ${formatValue(referenceLine.value)}`}
                        </p>
                    )}
                </>
            )}
        </ToolPanel>
    );
}

function PercentileLabels({
    names,
    pointOf,
    side,
    valueOf,
}: PercentileRowProperties) {
    const points = names.map((name) => pointOf(name));
    const places = spreadPositions(points, LABEL_GAP);
    const leaders = (
        <svg
            aria-hidden
            className="block w-full overflow-visible text-ink-muted"
            height={LEADER_HEIGHT}
            preserveAspectRatio="none"
            viewBox={`0 0 100 ${LEADER_HEIGHT}`}
        >
            {names.map((name, index) => (
                <line
                    key={name}
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                    x1={side === 'above' ? places[index] : points[index]}
                    x2={side === 'above' ? points[index] : places[index]}
                    y1={0}
                    y2={LEADER_HEIGHT}
                />
            ))}
        </svg>
    );
    return (
        <>
            {side === 'below' && leaders}
            <div className="relative h-9">
                {names.map((name, index) => (
                    <div
                        className="absolute top-0 flex -translate-x-1/2 flex-col items-center whitespace-nowrap"
                        data-percentile-label={name}
                        key={name}
                        style={{ left: `${places[index] ?? 0}%` }}
                    >
                        <span className="text-muted-foreground">
                            {name.toUpperCase()}
                        </span>
                        <span
                            className={cn(
                                'text-foreground',
                                name === MEDIAN && 'font-semibold',
                            )}
                        >
                            {valueOf(name)}
                        </span>
                    </div>
                ))}
            </div>
            {side === 'above' && leaders}
        </>
    );
}
