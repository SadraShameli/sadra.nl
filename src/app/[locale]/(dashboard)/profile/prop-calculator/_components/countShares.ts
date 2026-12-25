export interface CountShare {
    readonly count: string;
    readonly share: number;
}

const SMALLEST_SHOWN_SHARE = 0.005;
const SMALLEST_TAIL = 1e-9;

export function countShares(
    distribution: readonly number[],
    {
        hasOpenEnd,
        isTrimmed,
    }: { readonly hasOpenEnd: boolean; readonly isTrimmed: boolean },
): CountShare[] {
    const last = distribution.length - 1;
    const lastShown = isTrimmed
        ? distribution.findLastIndex((share) => share >= SMALLEST_SHOWN_SHARE)
        : last;
    const shares = distribution
        .slice(0, lastShown + 1)
        .map((share, count): CountShare => ({
            count:
                hasOpenEnd && count === last
                    ? `${String(count)}+`
                    : String(count),
            share,
        }));
    const tail = distribution
        .slice(lastShown + 1)
        .reduce((sum, share) => sum + share, 0);
    return tail > SMALLEST_TAIL
        ? [...shares, { count: `${String(lastShown + 1)}+`, share: tail }]
        : shares;
}
