import { median } from '~/lib/prop-calculator/stats';

export interface SampledPathRow {
    readonly day: number;
    readonly median: number;
    readonly [path: `p${number}`]: null | number;
}

export function sampledPathRows(
    curves: readonly (readonly number[])[],
): SampledPathRow[] {
    let dayCount = 0;
    for (const { length } of curves) dayCount = Math.max(dayCount, length);
    return Array.from({ length: dayCount }, (_, day) => ({
        ...Object.fromEntries(
            curves.map((curve, index) => [
                `p${String(index)}`,
                curve[day] ?? null,
            ]),
        ),
        day,
        median: median(
            curves.flatMap((curve) => {
                const value = curve[day];
                return value === undefined ? [] : [value];
            }),
        ),
    }));
}
