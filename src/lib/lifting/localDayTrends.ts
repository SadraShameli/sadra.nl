import { localIsoDate } from '~/lib/localDate';

interface SessionEstimate {
    readonly e1rm: number;
    readonly startedAt: Date;
}

interface SessionTonnage {
    readonly startedAt: Date;
    readonly tonnageKg: number;
}

export function bestE1rmByLocalDay(
    sessions: readonly SessionEstimate[],
): { date: string; e1rm: number }[] {
    const best = new Map<string, number>();
    for (const { e1rm, startedAt } of sessions) {
        const date = localIsoDate(startedAt);
        best.set(date, Math.max(best.get(date) ?? 0, e1rm));
    }
    return [...best]
        .map(([date, e1rm]) => ({ date, e1rm }))
        .toSorted((a, b) => a.date.localeCompare(b.date));
}

export function tonnageByLocalDay(
    sessions: readonly SessionTonnage[],
): Map<string, number> {
    const totals = new Map<string, number>();
    for (const { startedAt, tonnageKg } of sessions) {
        const date = localIsoDate(startedAt);
        totals.set(date, (totals.get(date) ?? 0) + tonnageKg);
    }
    return totals;
}
