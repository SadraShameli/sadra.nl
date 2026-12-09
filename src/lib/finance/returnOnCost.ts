export function returnOnCost(net: number, cost: number): null | number {
    return cost > 0 ? net / cost : null;
}
