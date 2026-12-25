const TRACK_START = 0;
const TRACK_END = 100;

export function spreadPositions(
    points: readonly number[],
    gap: number,
): number[] {
    const spread: number[] = [];
    for (const point of points) {
        const previous = spread.at(-1);
        spread.push(
            Math.max(
                point,
                previous === undefined ? TRACK_START : previous + gap,
            ),
        );
    }
    let limit = TRACK_END;
    return spread
        .toReversed()
        .map((position) => {
            const placed = Math.min(position, limit);
            limit = placed - gap;
            return placed;
        })
        .toReversed();
}
