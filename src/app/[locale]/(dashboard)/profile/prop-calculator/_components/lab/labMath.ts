export { twoBarrierPassProbability as gamblersRuinAsymmetric } from '~/lib/prop-calculator/economics';

export function probStreakAtLeast(N: number, k: number, q: number): number {
    if (k <= 0) return 1;
    if (N < k || q <= 0) return 0;
    if (q >= 1) return 1;
    const full = Math.pow(q, k);
    const none = Array.from({ length: k }, () => 1);
    none.push(1 - full);
    for (let trades = k + 1; trades <= N; trades++) {
        const before = none[trades - k - 1] ?? 1;
        none.push((none[trades - 1] ?? 1) - before * (1 - q) * full);
    }
    return 1 - (none.at(-1) ?? 1);
}
