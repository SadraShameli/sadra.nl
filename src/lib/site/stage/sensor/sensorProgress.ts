const HUMIDITY_FROM = 0.42;
const LOUDNESS_FROM = 0.66;

export function activeMetricAt(progress: number): number {
    if (progress >= LOUDNESS_FROM) return 2;
    return progress >= HUMIDITY_FROM ? 1 : 0;
}
