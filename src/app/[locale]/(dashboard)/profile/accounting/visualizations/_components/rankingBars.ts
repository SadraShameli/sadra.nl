const FULL_SCALE = 100;

export interface RankingScale {
    readonly barOf: (value: number) => RankingBar;
    readonly hasBothSides: boolean;
    readonly zero: number;
}

interface RankingBar {
    readonly start: number;
    readonly width: number;
}

export function rankingScaleOf(values: readonly number[]): RankingScale {
    const low = Math.min(0, ...values);
    const high = Math.max(0, ...values);
    const span = high - low;
    const positionOf = (value: number) =>
        span === 0 ? 0 : ((value - low) / span) * FULL_SCALE;
    const zero = positionOf(0);
    return {
        barOf: (value) => {
            const end = positionOf(value);
            return {
                start: Math.min(zero, end),
                width: Math.abs(end - zero),
            };
        },
        hasBothSides: low < 0 && high > 0,
        zero,
    };
}
