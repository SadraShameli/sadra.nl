import { PLAN_TIMEZONE } from '~/lib/trading/defaults';
import type { Grade, Outcome, WeightCategory } from '~/lib/trading/types';
import { type WindowGroup, windowKeyOf } from '~/lib/trading/windowGroups';
import { wallClockIn } from '~/lib/wallClock';

export type CalendarAssessment = Pick<
    AnalyzedAssessment,
    'createdAt' | 'grade' | 'outcome' | 'outcomeR'
>;

export interface AnalyzedAssessment {
    componentScores?: null | Partial<
        Record<WeightCategory, { earned: number; max: number }>
    >;
    createdAt: Date | string;
    executionDeviations?: null | string[];
    followedPlan?: boolean | null;
    grade: string;
    outcome: null | string;
    outcomeR: null | number;
    planId: null | string;
    window?: null | undefined | { label: string; start: string };
    windowId?: null | string;
    windowKey?: null | string;
}

export interface LightAssessment extends AnalyzedAssessment {
    actualRiskTaken?: null | number;
    id: string;
    outcomeNotes?: null | string;
    score: number;
    setupType?: null | string;
}

export const COUNTED_OUTCOMES = [
    'win',
    'loss',
    'breakeven',
] as const satisfies readonly Outcome[];

export const GRADE_RANK: Record<string, number> = {
    A: 1,
    'A+': 0,
    'A-': 2,
    B: 4,
    'B+': 3,
    'B-': 5,
    C: 7,
    'C+': 6,
    'C-': 8,
    D: 9,
    F: 10,
};

export const GRADE_DISPLAY_ORDER: Grade[] = [
    'A+',
    'A',
    'A-',
    'B+',
    'B',
    'B-',
    'C+',
    'C',
    'C-',
    'D',
    'F',
];

export interface CalendarSummary {
    readonly firstMonth: string;
    readonly hasOutcomes: boolean;
    readonly hasTrades: boolean;
    readonly streaks: StreakStats;
    readonly tradingDays: number;
    readonly weekdays: readonly WeekdayStats[];
    readonly weeks: readonly CalendarWeek[];
}

export interface CalendarWeek {
    readonly days: readonly DayCell[];
    readonly totals: TradeTotals;
    readonly weekend: readonly DayCell[];
}

export interface DayCell extends TradeTotals {
    bestGrade: null | string;
    date: string;
    inMonth: boolean;
}

export interface DrawdownStats {
    durationTrades: number;
    maxDrawdownDollars: number;
    maxDrawdownPct: number;
    troughBalance: number;
}

export interface EquityPoint {
    balance: number;
    date: string;
    drawdown: number;
}

export interface FilterCriteria {
    dateFrom?: null | string;
    dateTo?: null | string;
    grades?: string[];
    mentalFlags?: (
        'boredomHunt' | 'distracted' | 'hesitation' | 'revengeOrFomo'
    )[];
    outcomes?: string[];
    planIds?: string[];
    query?: null | string;
    setupTypes?: string[];
    windowKeys?: string[];
}

export type GradeTallies = Partial<Record<string, OutcomeTally>>;

export interface OutcomeTally {
    readonly avgR: number;
    readonly outcomes: number;
    readonly sumR: number;
    readonly winRate: number;
    readonly winRateWithR: number;
    readonly wins: number;
    readonly winsWithR: number;
    readonly withR: number;
}

export interface StreakStats {
    bestLoss: number;
    bestWin: number;
    currentLoss: number;
    currentWin: number;
}

export interface TradeTotals {
    breakevens: number;
    losses: number;
    noTrades: number;
    open: number;
    rSum: number;
    total: number;
    wins: number;
    withR: number;
}

export interface WeekdayStats {
    avgR: number;
    count: number;
    dow: number;
    winRate: number;
}

type OutcomeCount = 'breakevens' | 'losses' | 'noTrades' | 'open' | 'wins';

const COUNT_OF_OUTCOME: ReadonlyMap<null | string, OutcomeCount> = new Map([
    ['breakeven', 'breakevens'],
    ['loss', 'losses'],
    ['no-trade', 'noTrades'],
    ['win', 'wins'],
]);

const WEEKDAYS_PER_WEEK = 5;

const NO_TRADES: Readonly<TradeTotals> = {
    breakevens: 0,
    losses: 0,
    noTrades: 0,
    open: 0,
    rSum: 0,
    total: 0,
    wins: 0,
    withR: 0,
};

interface ImpactBucket {
    rs: number[];
    total: number;
    wins: number;
}

interface ImpactSummary {
    readonly avgR: null | number;
    readonly count: number;
    readonly winRate: number;
}

export function calendarSummary(
    rows: CalendarAssessment[],
    { month, today }: { readonly month: string; readonly today: string },
): CalendarSummary {
    return {
        firstMonth: rows
            .map(({ createdAt }) => monthOf(dateKey(createdAt)))
            .reduce((a, b) => (a < b ? a : b), monthOf(today)),
        hasOutcomes: rows.some((row) => hasOutcome(row)),
        hasTrades: rows.length > 0,
        streaks: computeStreaks(rows),
        tradingDays: consecutiveTradingDays(
            rows,
            new Date(`${today}T12:00:00Z`),
        ),
        weekdays: dayOfWeekStats(rows),
        weeks: calendarWeeks(month, rows),
    };
}

export function calendarWeeks(
    monthIso: string,
    rows: CalendarAssessment[],
): CalendarWeek[] {
    return dayCellGrid(monthIso, rows)
        .map((week) => {
            const days = week.slice(0, WEEKDAYS_PER_WEEK);
            const inMonth = week.filter((cell) => cell.inMonth);
            const weekend = week
                .slice(WEEKDAYS_PER_WEEK)
                .filter((cell) => cell.inMonth && cell.total > 0);
            return { days, totals: tradeTotals(inMonth), weekend };
        })
        .filter(
            ({ days, weekend }) =>
                weekend.length > 0 || days.some((cell) => cell.inMonth),
        );
}

export function componentScoreCorrelation(
    rows: AnalyzedAssessment[],
    category: WeightCategory,
): { avgR: number; count: number; pctOfMax: number }[] {
    const buckets: { rs: number[] }[] = [];
    for (let index = 0; index < 5; index++) buckets.push({ rs: [] });
    for (const r of rows) {
        if (!hasOutcomeR(r)) continue;
        const cs = r.componentScores?.[category];
        if (!cs || cs.max <= 0) continue;
        const pct = cs.earned / cs.max;
        const index = Math.min(4, Math.floor(pct * 5));
        buckets[index]?.rs.push(r.outcomeR);
    }
    return buckets.map((b, index) => ({
        avgR:
            b.rs.length > 0 ? b.rs.reduce((s, x) => s + x, 0) / b.rs.length : 0,
        count: b.rs.length,
        pctOfMax: (index + 1) * 20,
    }));
}

export function computeStreaks(rows: CalendarAssessment[]): StreakStats {
    const sorted = rows
        .filter((r) => isCountedOutcome(r.outcome))
        .toSorted(
            (a, b) =>
                toDate(b.createdAt).getTime() - toDate(a.createdAt).getTime(),
        );
    let currentWin = 0;
    let currentLoss = 0;
    for (const r of sorted) {
        if (r.outcome === 'win') {
            if (currentLoss > 0) break;
            currentWin += 1;
        } else if (r.outcome === 'loss') {
            if (currentWin > 0) break;
            currentLoss += 1;
        } else {
            break;
        }
    }

    let bestWin = 0;
    let bestLoss = 0;
    let runWin = 0;
    let runLoss = 0;
    const chrono = sorted.toReversed();
    for (const r of chrono) {
        if (r.outcome === 'win') {
            runWin += 1;
            runLoss = 0;
            if (runWin > bestWin) bestWin = runWin;
        } else if (r.outcome === 'loss') {
            runLoss += 1;
            runWin = 0;
            if (runLoss > bestLoss) bestLoss = runLoss;
        } else {
            runWin = 0;
            runLoss = 0;
        }
    }

    return { bestLoss, bestWin, currentLoss, currentWin };
}

export function consecutiveTradingDays(
    rows: readonly CalendarAssessment[],
    now: Date,
): number {
    const days = new Set<string>();
    for (const r of rows) {
        if (!isCountedOutcome(r.outcome)) continue;
        const day = dateKey(r.createdAt);
        const dow = dayOfWeek(r.createdAt);
        if (dow === 0 || dow === 6) continue;
        days.add(day);
    }
    if (days.size === 0) return 0;
    let count = 0;
    const cursor = new Date(now);
    for (let index = 0; index < 365; index++) {
        const k = dateKey(cursor);
        const dow = dayOfWeek(cursor);
        if (dow === 0 || dow === 6) {
            cursor.setDate(cursor.getDate() - 1);
            continue;
        }
        if (days.has(k)) {
            count += 1;
            cursor.setDate(cursor.getDate() - 1);
        } else {
            if (index === 0) {
                cursor.setDate(cursor.getDate() - 1);
                continue;
            }
            break;
        }
    }
    return count;
}

export function cumulativeRSeries(
    rows: AnalyzedAssessment[],
): { cumR: number; date: string; r: number }[] {
    const valid = rows
        .filter((r) => hasOutcomeR(r))
        .toSorted(
            (a, b) =>
                toDate(a.createdAt).getTime() - toDate(b.createdAt).getTime(),
        );
    let cum = 0;
    return valid.map((r) => {
        cum += r.outcomeR;
        return {
            cumR: cum,
            date: toDate(r.createdAt).toISOString(),
            r: r.outcomeR,
        };
    });
}

export function dateKey(d: Date | string, tz = PLAN_TIMEZONE): string {
    return wallClockIn(tz, toDate(d)).date;
}

export function dayCellGrid(
    monthIso: string,
    rows: CalendarAssessment[],
): DayCell[][] {
    const [yString, mString] = monthIso.split('-', 2);
    const year = Number(yString);
    const month = Number(mString);
    const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
    const lastOfMonth = new Date(Date.UTC(year, month, 0));

    const dayMap = new Map<string, DayCell>();
    for (const r of rows) {
        const key = dateKey(r.createdAt);
        const cell = dayMap.get(key) ?? {
            ...NO_TRADES,
            bestGrade: null,
            date: key,
            inMonth: true,
        };
        cell.total += 1;

        cell[countOf(r.outcome)] += 1;

        if (hasOutcomeR(r)) {
            cell.rSum += r.outcomeR;
            cell.withR += 1;
        }
        if (
            cell.bestGrade === null ||
            (GRADE_RANK[r.grade] ?? 99) < (GRADE_RANK[cell.bestGrade] ?? 99)
        ) {
            cell.bestGrade = r.grade;
        }
        dayMap.set(key, cell);
    }

    const startDow = firstOfMonth.getUTCDay();
    const mondayOffset = (startDow + 6) % 7;
    const gridStart = new Date(firstOfMonth);
    gridStart.setUTCDate(gridStart.getUTCDate() - mondayOffset);

    const weeks: DayCell[][] = [];
    const cursor = new Date(gridStart);
    while (cursor <= lastOfMonth || cursor.getUTCDay() !== 1) {
        const week: DayCell[] = [];
        for (let index = 0; index < 7; index++) {
            const y = cursor.getUTCFullYear();
            const m = String(cursor.getUTCMonth() + 1).padStart(2, '0');
            const d = String(cursor.getUTCDate()).padStart(2, '0');
            const key = `${y}-${m}-${d}`;
            const isInMonth = cursor.getUTCMonth() === month - 1;
            const existing = dayMap.get(key);
            week.push(
                existing
                    ? { ...existing, inMonth: isInMonth }
                    : {
                          ...NO_TRADES,
                          bestGrade: null,
                          date: key,
                          inMonth: isInMonth,
                      },
            );
            cursor.setUTCDate(cursor.getUTCDate() + 1);
        }
        weeks.push(week);
        if (weeks.length > 6) break;
    }
    return weeks;
}

export function dayOfWeek(d: Date | string, tz = PLAN_TIMEZONE): number {
    return new Date(dateKey(d, tz)).getUTCDay();
}

export function dayOfWeekStats(rows: CalendarAssessment[]): WeekdayStats[] {
    const buckets = new Map<
        number,
        { rs: number[]; total: number; wins: number }
    >();
    for (const r of rows) {
        if (!isCountedOutcome(r.outcome)) continue;
        const dow = dayOfWeek(r.createdAt);
        const b = buckets.get(dow) ?? { rs: [], total: 0, wins: 0 };
        b.total += 1;
        if (r.outcome === 'win') b.wins += 1;
        if (r.outcomeR !== null && Number.isFinite(r.outcomeR))
            b.rs.push(r.outcomeR);
        buckets.set(dow, b);
    }
    return [1, 2, 3, 4, 5].map((dow) => {
        const b = buckets.get(dow);
        return {
            avgR:
                b && b.rs.length > 0
                    ? b.rs.reduce((s, x) => s + x, 0) / b.rs.length
                    : 0,
            count: b?.total ?? 0,
            dow,
            winRate: b && b.total > 0 ? b.wins / b.total : 0,
        };
    });
}

export function deviationFrequency(
    rows: AnalyzedAssessment[],
): { count: number; deviation: string; winRate: number }[] {
    const counts = new Map<string, { total: number; wins: number }>();
    for (const r of rows) {
        if (
            !isCountedOutcome(r.outcome) ||
            !r.executionDeviations ||
            r.executionDeviations.length === 0
        )
            continue;
        for (const d of r.executionDeviations) {
            const b = counts.get(d) ?? { total: 0, wins: 0 };
            b.total += 1;
            if (r.outcome === 'win') b.wins += 1;
            counts.set(d, b);
        }
    }
    return [...counts]
        .map(([deviation, b]) => ({
            count: b.total,
            deviation,
            winRate: b.total > 0 ? b.wins / b.total : 0,
        }))
        .toSorted((a, b) => b.count - a.count);
}

export function drawdownStats(points: EquityPoint[]): DrawdownStats {
    if (points.length === 0) {
        return {
            durationTrades: 0,
            maxDrawdownDollars: 0,
            maxDrawdownPct: 0,
            troughBalance: 0,
        };
    }
    let maxDdPct = 0;
    let maxDdDollars = 0;
    let trough = points[0]?.balance ?? 0;
    let worstRun = 0;
    let peak = points[0]?.balance ?? 0;
    let isInDrawdown = false;
    let currentRunStart = -1;

    for (const [index, p] of points.entries()) {
        if (p.balance >= peak) {
            peak = p.balance;
            if (isInDrawdown) {
                isInDrawdown = false;
                const runLength = index - currentRunStart;
                if (runLength > worstRun) worstRun = runLength;
            }
        } else {
            if (!isInDrawdown) {
                isInDrawdown = true;
                currentRunStart = index;
            }
            const ddDollars = peak - p.balance;
            if (ddDollars > maxDdDollars) {
                maxDdDollars = ddDollars;
                trough = p.balance;
            }
            const ddPct = peak === 0 ? 0 : ddDollars / peak;
            if (ddPct > maxDdPct) maxDdPct = ddPct;
        }
    }
    if (isInDrawdown) {
        const runLength = points.length - currentRunStart;
        if (runLength > worstRun) worstRun = runLength;
    }

    return {
        durationTrades: worstRun,
        maxDrawdownDollars: maxDdDollars,
        maxDrawdownPct: maxDdPct,
        troughBalance: trough,
    };
}

export function equityCurveFromR(
    rows: LightAssessment[],
    options: { dollarRiskPerTrade: number; startingBalance: number },
): EquityPoint[] {
    const valid = rows
        .filter((r) => hasOutcomeR(r))
        .toSorted(
            (a, b) =>
                toDate(a.createdAt).getTime() - toDate(b.createdAt).getTime(),
        );

    let balance = options.startingBalance;
    let peak = balance;
    return valid.map((r) => {
        balance += r.outcomeR * options.dollarRiskPerTrade;
        if (balance > peak) peak = balance;
        const drawdown = peak === 0 ? 0 : 1 - balance / peak;
        return {
            balance,
            date: toDate(r.createdAt).toISOString(),
            drawdown,
        };
    });
}

export function executionImpactByGrade(rows: AnalyzedAssessment[]): {
    deviated: ImpactSummary;
    followed: ImpactSummary;
}[] {
    const counted = rows.filter(
        (r) =>
            isCountedOutcome(r.outcome) &&
            r.followedPlan !== undefined &&
            r.followedPlan !== null,
    );
    const followed = emptyImpactBucket();
    const deviated = emptyImpactBucket();
    for (const r of counted) {
        const target = r.followedPlan ? followed : deviated;
        target.total += 1;
        if (r.outcome === 'win') target.wins += 1;
        if (r.outcomeR !== null && Number.isFinite(r.outcomeR))
            target.rs.push(r.outcomeR);
    }
    return [
        {
            deviated: summarizeImpactBucket(deviated),
            followed: summarizeImpactBucket(followed),
        },
    ];
}

export function expectancyR(rows: LightAssessment[]): {
    avgR: number;
    sample: number;
    winRate: number;
} {
    const tally = outcomeTally(rows);
    return {
        avgR: tally.avgR,
        sample: tally.withR,
        winRate: tally.winRateWithR,
    };
}

export function filterAssessments<
    T extends LightAssessment & {
        mentalFlags?: null | string[];
        notesSnippet?: null | string;
        windowKey?: null | string;
    },
>(rows: T[], criteria: FilterCriteria): T[] {
    return rows.filter((r) => {
        if (
            (criteria.grades &&
                criteria.grades.length > 0 &&
                !criteria.grades.includes(r.grade)) ||
            (criteria.outcomes &&
                criteria.outcomes.length > 0 &&
                (!r.outcome || !criteria.outcomes.includes(r.outcome))) ||
            (criteria.windowKeys &&
                criteria.windowKeys.length > 0 &&
                (!r.windowKey || !criteria.windowKeys.includes(r.windowKey))) ||
            (criteria.setupTypes &&
                criteria.setupTypes.length > 0 &&
                (!r.setupType || !criteria.setupTypes.includes(r.setupType))) ||
            (criteria.planIds &&
                criteria.planIds.length > 0 &&
                (!r.planId || !criteria.planIds.includes(r.planId)))
        )
            return false;
        if (criteria.mentalFlags && criteria.mentalFlags.length > 0) {
            const flags = new Set(r.mentalFlags);
            if (criteria.mentalFlags.every((f) => !flags.has(f))) return false;
        }
        if (
            (criteria.dateFrom && dateKey(r.createdAt) < criteria.dateFrom) ||
            (criteria.dateTo && dateKey(r.createdAt) > criteria.dateTo)
        )
            return false;
        const q = criteria.query?.trim().toLowerCase();
        if (q) {
            const haystack = (r.notesSnippet ?? '').toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });
}

export function gradeCalibration(
    rows: AnalyzedAssessment[],
): { avgR: number; count: number; grade: Grade }[] {
    const buckets = new Map<string, { rs: number[] }>();
    for (const r of rows) {
        if (!hasOutcomeR(r)) continue;
        const b = buckets.get(r.grade) ?? { rs: [] };
        b.rs.push(r.outcomeR);
        buckets.set(r.grade, b);
    }
    return GRADE_DISPLAY_ORDER.map((g) => {
        const b = buckets.get(g);
        const count = b?.rs.length ?? 0;
        return {
            avgR:
                count > 0
                    ? (b?.rs ?? []).reduce((s, x) => s + x, 0) / count
                    : 0,
            count,
            grade: g,
        };
    });
}

export function hasOutcome(row: Pick<AnalyzedAssessment, 'outcome'>): boolean {
    return isCountedOutcome(row.outcome);
}

export function hasOutcomeR<T extends CalendarAssessment>(
    row: T,
): row is T & { outcomeR: number } {
    return (
        hasOutcome(row) &&
        row.outcomeR !== null &&
        Number.isFinite(row.outcomeR)
    );
}

export function monthOf(day: string): string {
    return day.slice(0, 7);
}

export function outcomeDistribution(rows: AnalyzedAssessment[]): {
    count: number;
    outcome: Outcome;
    share: null | number;
}[] {
    const { outcomes } = outcomeTally(rows);
    return (['win', 'loss', 'breakeven', 'no-trade'] as const).map(
        (outcome) => {
            const count = rows.filter((row) => row.outcome === outcome).length;
            return {
                count,
                outcome,
                share: isCountedOutcome(outcome)
                    ? ratioOf(count, outcomes)
                    : null,
            };
        },
    );
}

export function outcomeTally(
    rows: readonly AnalyzedAssessment[],
): OutcomeTally {
    const outcomes = rows.filter((r) => hasOutcome(r));
    const withR = outcomes.filter((r) => hasOutcomeR(r));
    const wins = winsIn(outcomes);
    const winsWithR = winsIn(withR);
    const sumR = withR.reduce((s, r) => s + r.outcomeR, 0);
    return {
        avgR: ratioOf(sumR, withR.length),
        outcomes: outcomes.length,
        sumR,
        winRate: ratioOf(wins, outcomes.length),
        winRateWithR: ratioOf(winsWithR, withR.length),
        wins,
        winsWithR,
        withR: withR.length,
    };
}

export function perWindowStats(rows: AnalyzedAssessment[]): (WindowGroup & {
    avgR: number;
    count: number;
    windowId: string;
    winRate: number;
})[] {
    const buckets = new Map<
        string,
        {
            label: string;
            planIds: Set<string>;
            rs: number[];
            start: null | string;
            total: number;
            windowId: string;
            wins: number;
        }
    >();
    for (const r of rows) {
        if (!r.windowId) continue;
        const key = r.window
            ? windowKeyOf({ ...r.window, id: r.windowId })
            : r.windowId;
        const b = buckets.get(key) ?? {
            label: r.window?.label ?? r.windowId,
            planIds: new Set<string>(),
            rs: [],
            start: r.window?.start ?? null,
            total: 0,
            windowId: r.windowId,
            wins: 0,
        };
        if (r.planId !== null) b.planIds.add(r.planId);
        if (isCountedOutcome(r.outcome)) {
            b.total += 1;
            if (r.outcome === 'win') b.wins += 1;
            if (r.outcomeR !== null && Number.isFinite(r.outcomeR))
                b.rs.push(r.outcomeR);
        }
        buckets.set(key, b);
    }
    const inDayOrder = [...buckets].toSorted(([, a], [, b]) => {
        if (a.start === b.start) return 0;
        if (a.start === null) return 1;
        if (b.start === null) return -1;
        return a.start < b.start ? -1 : 1;
    });
    return inDayOrder.map(([key, b]) => ({
        avgR:
            b.rs.length > 0 ? b.rs.reduce((s, x) => s + x, 0) / b.rs.length : 0,
        count: b.total,
        key,
        label: b.label,
        planIds: [...b.planIds],
        start: b.start,
        windowId: b.windowId,
        winRate: b.total > 0 ? b.wins / b.total : 0,
    }));
}

export function ratioOf(part: number, total: number): number {
    return total > 0 ? part / total : 0;
}

export function toDate(d: Date | string): Date {
    return d instanceof Date ? d : new Date(d);
}

export function tradeTotals(parts: readonly TradeTotals[]): TradeTotals {
    const totals = { ...NO_TRADES };
    for (const part of parts) {
        totals.breakevens += part.breakevens;
        totals.losses += part.losses;
        totals.noTrades += part.noTrades;
        totals.open += part.open;
        totals.rSum += part.rSum;
        totals.total += part.total;
        totals.wins += part.wins;
        totals.withR += part.withR;
    }
    return totals;
}

export function winRateByGrade(
    rows: AnalyzedAssessment[],
): { count: number; grade: Grade; winRate: number; wins: number }[] {
    const buckets = new Map<string, { total: number; wins: number }>();
    for (const r of rows) {
        if (!isCountedOutcome(r.outcome)) continue;
        const b = buckets.get(r.grade) ?? { total: 0, wins: 0 };
        b.total += 1;
        if (r.outcome === 'win') b.wins += 1;
        buckets.set(r.grade, b);
    }
    return GRADE_DISPLAY_ORDER.map((g) => {
        const b = buckets.get(g);
        return {
            count: b?.total ?? 0,
            grade: g,
            winRate: b && b.total > 0 ? b.wins / b.total : 0,
            wins: b?.wins ?? 0,
        };
    });
}

function countOf(outcome: null | string): OutcomeCount {
    return COUNT_OF_OUTCOME.get(outcome) ?? 'open';
}

function emptyImpactBucket(): ImpactBucket {
    return { rs: [], total: 0, wins: 0 };
}

function isCountedOutcome(o: null | string): o is Outcome {
    return (COUNTED_OUTCOMES as readonly (null | string)[]).includes(o);
}

function summarizeImpactBucket(b: ImpactBucket): ImpactSummary {
    return {
        avgR:
            b.rs.length > 0
                ? b.rs.reduce((s, x) => s + x, 0) / b.rs.length
                : null,
        count: b.total,
        winRate: b.total > 0 ? b.wins / b.total : 0,
    };
}

function winsIn(rows: readonly Pick<AnalyzedAssessment, 'outcome'>[]): number {
    return rows.filter((r) => r.outcome === 'win').length;
}
