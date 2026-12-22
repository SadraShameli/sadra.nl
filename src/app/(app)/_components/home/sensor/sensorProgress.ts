const HUMIDITY_FROM = 0.42;
const LOUDNESS_FROM = 0.66;
const HANDOVER = 0.08;

export function activeMetricAt(progress: number): number {
    if (progress >= LOUDNESS_FROM) return 2;
    return progress >= HUMIDITY_FROM ? 1 : 0;
}

export function metricPositionAt(progress: number): number {
    return (
        handedOver(progress, HUMIDITY_FROM) +
        handedOver(progress, LOUDNESS_FROM)
    );
}

function handedOver(progress: number, middle: number): number {
    const share = Math.min(
        1,
        Math.max(0, (progress - middle + HANDOVER) / (2 * HANDOVER)),
    );
    return share * share * (3 - 2 * share);
}
