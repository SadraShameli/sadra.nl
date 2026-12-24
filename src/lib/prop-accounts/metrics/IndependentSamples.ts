import { mean } from '~/lib/prop-calculator/stats';

export interface CopyGroupKey {
    readonly copyGroupId: null | string;
    readonly ordinal?: number;
    readonly purchasedOn: string;
}

export interface IndependentValue extends CopyGroupKey {
    readonly value: number;
}

export function copyKeyOf(entry: { readonly row: CopyGroupKey }): CopyGroupKey {
    const { copyGroupId, purchasedOn } = entry.row;
    return { copyGroupId, purchasedOn };
}

export function independentSampleCount(items: readonly CopyGroupKey[]): number {
    return independentSamples(items).length;
}

export function independentSamples<T extends CopyGroupKey>(
    items: readonly T[],
): readonly (readonly T[])[] {
    const groups: T[][] = [];
    const indexByKey = new Map<string, number>();
    for (const item of items) {
        if (item.copyGroupId === null) {
            groups.push([item]);
            continue;
        }
        const key = `${item.copyGroupId}::${item.purchasedOn}::${String(item.ordinal ?? 0)}`;
        const existingIndex = indexByKey.get(key);
        if (existingIndex === undefined) {
            indexByKey.set(key, groups.length);
            groups.push([item]);
        } else {
            groups[existingIndex]?.push(item);
        }
    }
    return groups;
}

export function independentValues(
    items: readonly IndependentValue[],
): readonly number[] {
    return independentSamples(items).map((copies) =>
        mean(copies.map((copy) => copy.value)),
    );
}
