import { niceStep } from './value-scale';

export interface RoundBin {
    readonly count: number;
    readonly from: number;
    readonly to: number;
}

const DEFAULT_MAX_BINS = 20;
const SLACK = 1e-9;

export function roundBins(
    values: readonly number[],
    {
        including = [],
        isWhole = false,
        maxBins = DEFAULT_MAX_BINS,
    }: {
        readonly including?: readonly number[];
        readonly isWhole?: boolean;
        readonly maxBins?: number;
    } = {},
): RoundBin[] {
    if (values.length === 0) return [];
    let low = Infinity;
    let high = -Infinity;
    for (const value of [...including, ...values]) {
        low = Math.min(low, value);
        high = Math.max(high, value);
    }
    const span = high === low ? Math.abs(high) || 1 : high - low;
    const { fractionDigits, size: width } = niceStep(span / maxBins, isWhole);
    const first = Math.floor(low / width + SLACK);
    const counts = Array.from(
        { length: Math.floor(high / width + SLACK) - first + 1 },
        () => 0,
    );
    for (const value of values) {
        const index = Math.floor(value / width + SLACK) - first;
        counts[index] = (counts[index] ?? 0) + 1;
    }
    const edge = (index: number) =>
        Number(((first + index) * width).toFixed(fractionDigits));
    return counts.map((count, index) => ({
        count,
        from: edge(index),
        to: edge(index + 1),
    }));
}
