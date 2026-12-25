export enum SeriesLook {
    Dashed = 'dashed',
    Dotted = 'dotted',
    Soft = 'soft',
    Solid = 'solid',
    Striped = 'striped',
}

export enum SeriesShape {
    Band = 'band',
    Bar = 'bar',
    Dots = 'dots',
    Line = 'line',
}

const CHART_STROKE_WIDTH = 1.6;
export const CHART_BAND_OPACITY = 0.18;

const PATTERN_LOOKS = [SeriesLook.Dotted, SeriesLook.Striped] as const;
const PATTERN_TILE = 6;
const SWATCH = { height: 10, width: 20 } as const;
const SWATCH_MIDDLE = SWATCH.height / 2;

const LINE_PAINT: Readonly<
    Record<
        SeriesLook,
        { readonly stroke: string; readonly strokeDasharray?: string }
    >
> = {
    [SeriesLook.Dashed]: { stroke: 'var(--ink)', strokeDasharray: '7 4' },
    [SeriesLook.Dotted]: { stroke: 'var(--ink-muted)', strokeDasharray: '2 3' },
    [SeriesLook.Soft]: { stroke: 'var(--chart-3)' },
    [SeriesLook.Solid]: { stroke: 'var(--ink)' },
    [SeriesLook.Striped]: {
        stroke: 'var(--ink-muted)',
        strokeDasharray: '9 3 2 3',
    },
};

export function barPaint(
    look: SeriesLook,
    patternPrefix: string,
): {
    readonly fill: string;
    readonly stroke?: string;
    readonly strokeWidth?: number;
} {
    switch (look) {
        case SeriesLook.Dashed: {
            return {
                fill: 'var(--surface)',
                stroke: 'var(--ink)',
                strokeWidth: 1,
            };
        }
        case SeriesLook.Dotted:
        case SeriesLook.Striped: {
            return {
                fill: `url(#${patternId(patternPrefix, look)})`,
                stroke: 'var(--ink-muted)',
                strokeWidth: 1,
            };
        }
        case SeriesLook.Soft: {
            return { fill: 'var(--chart-3)' };
        }
        case SeriesLook.Solid: {
            return { fill: 'var(--camel)' };
        }
    }
}

export function linePaint(look: SeriesLook) {
    return { ...LINE_PAINT[look], strokeWidth: CHART_STROKE_WIDTH };
}

export function SeriesDot({
    cx,
    cy,
    look,
    r = 3,
}: {
    readonly cx?: number;
    readonly cy?: number;
    readonly look: SeriesLook;
    readonly r?: number;
}) {
    if (cx === undefined || cy === undefined) return null;
    const { stroke } = LINE_PAINT[look];
    switch (look) {
        case SeriesLook.Dashed: {
            return (
                <circle
                    cx={cx}
                    cy={cy}
                    fill="var(--surface)"
                    r={r}
                    stroke={stroke}
                    strokeWidth={CHART_STROKE_WIDTH}
                />
            );
        }
        case SeriesLook.Dotted: {
            return (
                <path
                    d={`M${cx - r},${cy - r}L${cx + r},${cy + r}M${cx - r},${cy + r}L${cx + r},${cy - r}`}
                    stroke={stroke}
                    strokeWidth={CHART_STROKE_WIDTH}
                />
            );
        }
        case SeriesLook.Soft: {
            return (
                <rect
                    fill={stroke}
                    height={r * 2}
                    width={r * 2}
                    x={cx - r}
                    y={cy - r}
                />
            );
        }
        case SeriesLook.Solid: {
            return <circle cx={cx} cy={cy} fill={stroke} r={r} />;
        }
        case SeriesLook.Striped: {
            return (
                <path
                    d={`M${cx},${cy - r - 1}L${cx + r + 1},${cy + r}L${cx - r - 1},${cy + r}Z`}
                    fill={stroke}
                />
            );
        }
    }
}

export function SeriesPatterns({ prefix }: { readonly prefix: string }) {
    return (
        <svg aria-hidden className="absolute" height={0} width={0}>
            <defs>
                {PATTERN_LOOKS.map((look) => (
                    <pattern
                        height={PATTERN_TILE}
                        id={patternId(prefix, look)}
                        key={look}
                        patternTransform={
                            look === SeriesLook.Striped
                                ? 'rotate(45)'
                                : undefined
                        }
                        patternUnits="userSpaceOnUse"
                        width={PATTERN_TILE}
                    >
                        <rect
                            fill="var(--surface)"
                            height={PATTERN_TILE}
                            width={PATTERN_TILE}
                        />
                        {look === SeriesLook.Striped ? (
                            <rect
                                fill="var(--ink-muted)"
                                height={PATTERN_TILE}
                                width={PATTERN_TILE / 3}
                            />
                        ) : (
                            <circle
                                cx={PATTERN_TILE / 2}
                                cy={PATTERN_TILE / 2}
                                fill="var(--ink-muted)"
                                r={1}
                            />
                        )}
                    </pattern>
                ))}
            </defs>
        </svg>
    );
}

export function SeriesSwatch({
    look,
    patternPrefix,
    shape,
}: {
    readonly look: SeriesLook;
    readonly patternPrefix: string;
    readonly shape: SeriesShape;
}) {
    return (
        <svg
            aria-hidden
            className="h-2.5! w-5! shrink-0"
            data-look={look}
            data-slot="series-swatch"
            height={SWATCH.height}
            width={SWATCH.width}
        >
            {swatchMark(look, patternPrefix, shape)}
        </svg>
    );
}

function patternId(prefix: string, look: SeriesLook): string {
    return `${prefix}-${look}`;
}

function swatchMark(look: SeriesLook, prefix: string, shape: SeriesShape) {
    switch (shape) {
        case SeriesShape.Band: {
            return (
                <rect
                    fill={linePaint(look).stroke}
                    fillOpacity={CHART_BAND_OPACITY}
                    height={SWATCH.height}
                    rx={2}
                    width={SWATCH.width}
                />
            );
        }
        case SeriesShape.Bar: {
            return (
                <rect
                    {...barPaint(look, prefix)}
                    height={SWATCH.height - 1}
                    rx={2}
                    width={SWATCH.height - 1}
                    x={(SWATCH.width - SWATCH.height) / 2 + 0.5}
                    y={0.5}
                />
            );
        }
        case SeriesShape.Dots: {
            return (
                <SeriesDot
                    cx={SWATCH.width / 2}
                    cy={SWATCH_MIDDLE}
                    look={look}
                />
            );
        }
        case SeriesShape.Line: {
            return (
                <line
                    {...linePaint(look)}
                    x1={0}
                    x2={SWATCH.width}
                    y1={SWATCH_MIDDLE}
                    y2={SWATCH_MIDDLE}
                />
            );
        }
    }
}
