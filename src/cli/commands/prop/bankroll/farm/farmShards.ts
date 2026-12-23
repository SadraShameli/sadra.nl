import { type FarmCell } from '~/lib/prop-calculator/farm';

export function farmShards(
    cells: readonly FarmCell[],
    count: number,
): readonly (readonly FarmCell[])[] {
    const groups = new Map<string, FarmCell[]>();
    for (const cell of cells) {
        const key = sharedWorkKey(cell);
        const group = groups.get(key);
        if (group === undefined) groups.set(key, [cell]);
        else group.push(cell);
    }
    const largest = Math.max(1, Math.ceil(cells.length / count));
    const shards = Array.from({ length: count }, (): FarmCell[] => []);
    const parts = groups
        .values()
        .toArray()
        .flatMap((group) => partsOf(group, largest))
        .toSorted((a, b) => b.length - a.length);
    for (const part of parts) {
        const lightest = shards.reduce((least, shard) =>
            shard.length < least.length ? shard : least,
        );
        lightest.push(...part);
    }
    return shards.filter((shard) => shard.length > 0);
}

function partsOf(
    group: readonly FarmCell[],
    largest: number,
): readonly (readonly FarmCell[])[] {
    return Array.from(
        { length: Math.ceil(group.length / largest) },
        (_, index) => group.slice(index * largest, (index + 1) * largest),
    );
}

function sharedWorkKey(cell: FarmCell): string {
    return JSON.stringify([
        cell.edgeShare,
        cell.edgeShape,
        cell.extraCostR,
        cell.tradeCost,
        cell.plans.map((plan) => [
            plan.firm,
            plan.variant,
            plan.strategies,
            plan.spread,
            plan.streams,
            plan.evalRisk,
            plan.evalGiveUpBelow,
        ]),
    ]);
}
