import { type SimOutputs } from '~/lib/prop-calculator';
import { median } from '~/lib/prop-calculator/stats';

export interface SampledPathRow {
    readonly day: number;
    readonly median: number;
    readonly [path: `p${number}`]: null | number;
}

export function evalEndDayOf({
    daysToPassP50,
}: Pick<SimOutputs, 'daysToPassP50'>): null | number {
    return Number.isFinite(daysToPassP50) && daysToPassP50 > 0
        ? Math.round(daysToPassP50)
        : null;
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
