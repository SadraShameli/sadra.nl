export interface ValueScale {
    readonly domain: readonly [number, number];
    readonly fractionDigits: number;
    readonly ticks: readonly number[];
}

interface Extent {
    readonly high: number;
    readonly low: number;
}

interface NiceStep {
    readonly fractionDigits: number;
    readonly size: number;
}

interface ValueScaleOptions {
    readonly hasZero?: boolean;
    readonly isWhole?: boolean;
    readonly maxSteps?: number;
}

const NICE_FACTORS = [1, 2, 2.5, 5, 10] as const;
const DEFAULT_MAX_STEPS = 4;
const AXIS_MAX_STEPS = 6;
const MAX_ALIGNED_STEPS = 5;
const FLAT_SHARE = 0.05;
const SHORT_END_SHARE = 0.4;
const SHORT_END_ROOM = 1.15;
const SHORT_SIDE_SHARE = 0.1;
const SLACK = 1e-9;

export const PERCENT_SCALE: ValueScale = {
    domain: [0, 1],
    fractionDigits: 2,
    ticks: [0, 0.25, 0.5, 0.75, 1],
};

export function alignedValueScales(
    first: readonly (null | number)[],
    second: readonly (null | number)[],
): readonly [ValueScale, ValueScale] {
    const extents = [
        extentOf(first, true) ?? { high: 1, low: 0 },
        extentOf(second, true) ?? { high: 1, low: 0 },
    ] as const;
    let best: null | {
        readonly scales: readonly [ValueScale, ValueScale];
        readonly waste: number;
    } = null;
    for (let below = 0; below < MAX_ALIGNED_STEPS; below++) {
        for (let above = 0; above + below <= MAX_ALIGNED_STEPS; above++) {
            if (above + below < 2) continue;
            const steps = extents.map((extent) =>
                alignedStep(extent, above, below),
            );
            const [left, right] = steps;
            if (!left || !right) continue;
            const waste = extents.reduce(
                (sum, { high, low }, index) =>
                    sum +
                    ((steps[index]?.size ?? 0) * (above + below)) /
                        (high - low || 1),
                0,
            );
            if (best !== null && best.waste <= waste) continue;
            best = {
                scales: [
                    scaleOf(left, -below, above),
                    scaleOf(right, -below, above),
                ],
                waste,
            };
        }
    }
    return best?.scales ?? [valueScaleOf(first), valueScaleOf(second)];
}

export function niceStep(atLeast: number, isWhole = false): NiceStep {
    const exponent = Math.floor(Math.log10(atLeast) + SLACK);
    const power = 10 ** exponent;
    for (const factor of NICE_FACTORS) {
        const size = factor * power;
        if (size < atLeast * (1 - SLACK)) continue;
        if (isWhole && !Number.isSafeInteger(size)) continue;
        const fractionDigits = Math.max(0, digitsOf(factor) - exponent);
        return { fractionDigits, size: rounded(size, fractionDigits) };
    }
    return { fractionDigits: 0, size: Math.max(1, Math.ceil(atLeast)) };
}

export function numberAxisOf(
    values: readonly number[],
    options: ValueScaleOptions = {},
): ValueScale {
    const { fractionDigits, ticks } = valueScaleOf(values, {
        maxSteps: AXIS_MAX_STEPS,
        ...options,
    });
    const extent = extentOf(values, options.hasZero === true);
    if (extent === null || extent.high === extent.low) {
        const at = extent?.high ?? 0;
        return { domain: [at - 1, at + 1], fractionDigits, ticks: [at] };
    }
    return {
        domain: [extent.low, extent.high],
        fractionDigits,
        ticks: ticks.filter(
            (tick) => tick >= extent.low && tick <= extent.high,
        ),
    };
}

export function valueScaleOf(
    values: readonly (null | number)[],
    {
        hasZero = false,
        isWhole = false,
        maxSteps = DEFAULT_MAX_STEPS,
    }: ValueScaleOptions = {},
): ValueScale {
    const extent = widened(extentOf(values, hasZero));
    const step = niceStep(steppedSpanOf(extent) / maxSteps, isWhole);
    return withShortEnds(
        scaleOf(
            step,
            Math.floor(extent.low / step.size + SLACK),
            Math.ceil(extent.high / step.size - SLACK),
        ),
        extent,
        step.size,
    );
}

function alignedStep(
    { high, low }: Extent,
    above: number,
    below: number,
): NiceStep | null {
    if ((above === 0 && high > 0) || (below === 0 && low < 0)) return null;
    const needed = Math.max(
        above === 0 ? 0 : high / above,
        below === 0 ? 0 : -low / below,
    );
    return niceStep(needed > 0 ? needed : 1);
}

function digitsOf(factor: number): number {
    if (factor === 10) return -1;
    return Number.isSafeInteger(factor) ? 0 : 1;
}

function extentOf(
    values: readonly (null | number)[],
    hasZero: boolean,
): Extent | null {
    let low = hasZero ? 0 : Infinity;
    let high = hasZero ? 0 : -Infinity;
    for (const value of values) {
        if (value === null || !Number.isFinite(value)) continue;
        low = Math.min(low, value);
        high = Math.max(high, value);
    }
    return low > high ? null : { high, low };
}

function rounded(value: number, fractionDigits: number): number {
    return Number(value.toFixed(fractionDigits)) + 0;
}

function scaleOf(step: NiceStep, first: number, last: number): ValueScale {
    const ticks = Array.from({ length: last - first + 1 }, (_, index) =>
        rounded((first + index) * step.size, step.fractionDigits),
    );
    return {
        domain: [ticks[0] ?? 0, ticks.at(-1) ?? 1],
        fractionDigits: step.fractionDigits,
        ticks,
    };
}

function steppedSpanOf({ high, low }: Extent): number {
    const minor = Math.min(high, -low);
    const major = Math.max(high, -low);
    return minor > 0 && minor < major * SHORT_SIDE_SHARE ? major : high - low;
}

function widened(extent: Extent | null): Extent {
    if (extent === null) return { high: 1, low: 0 };
    const { high, low } = extent;
    if (high > low) return extent;
    if (high === 0) return { high: 1, low: 0 };
    const margin = Math.abs(high) * FLAT_SHARE;
    return { high: high + margin, low: low - margin };
}

function withShortEnds(
    scale: ValueScale,
    { high, low }: Extent,
    step: number,
): ValueScale {
    const isShort = (end: number) =>
        end !== 0 && Math.abs(end) < step * SHORT_END_SHARE;
    if (low < 0 && high > 0 && isShort(low)) {
        return {
            ...scale,
            domain: [low * SHORT_END_ROOM, scale.domain[1]],
            ticks: scale.ticks.slice(1),
        };
    }
    return low < 0 && high > 0 && isShort(high)
        ? {
              ...scale,
              domain: [scale.domain[0], high * SHORT_END_ROOM],
              ticks: scale.ticks.slice(0, -1),
          }
        : scale;
}
