import {
    floorToWholeCents,
    ONE_CENT,
    type SimInputs,
    type SimOutputs,
} from '~/lib/prop-calculator';

import { probStreakAtLeast } from './lab/labMath';

export interface ResilienceFigures {
    readonly evenSplit: number;
    readonly isJustUnderSplit: boolean;
    readonly lossToler: number;
    readonly p95: number;
    readonly rows: readonly ResilienceRow[];
    readonly safeRisk: number;
}

export interface ResilienceRow {
    readonly damage: number;
    readonly isTolerance: boolean;
    readonly n: number;
    readonly prob: null | number;
    readonly survives: boolean;
}

export interface ShownSafeRisk {
    readonly amount: number;
    readonly isBelow: boolean;
    readonly share: number;
}

const BASE_STREAKS = [3, 4, 5, 6, 7, 8, 9, 10] as const;
const MAX_LISTED_TOLERANCE = 20;

export function listedStreaks(
    inputs: Pick<SimInputs, 'plan' | 'riskPerTrade'>,
): readonly number[] {
    return streaksAround(lossTolerance(inputs));
}

export function resilienceFigures(
    inputs: Pick<SimInputs, 'plan' | 'riskPerTrade' | 'winrate'>,
    result: Pick<
        SimOutputs,
        'expectedAttempts' | 'maxLosingStreakP95' | 'tradesPerSuccessfulAttempt'
    >,
): ResilienceFigures {
    const { plan, riskPerTrade, winrate } = inputs;
    const dd = plan.drawdown.amount;
    const canSurvive = survivalOf(plan);
    const lossToler = lossTolerance(inputs);
    const p95 = Math.round(result.maxLosingStreakP95);
    const q = 1 - winrate;
    const exposure =
        result.tradesPerSuccessfulAttempt > 0
            ? Math.round(
                  result.tradesPerSuccessfulAttempt * result.expectedAttempts,
              )
            : null;

    const rows = streaksAround(lossToler).map((n) => ({
        damage: Math.min(n * riskPerTrade, dd),
        isTolerance: n === lossToler,
        n,
        prob: exposure === null ? null : probStreakAtLeast(exposure, n, q),
        survives: canSurvive(n * riskPerTrade),
    }));

    const safeRisk = p95 > 0 ? largestSurvivingRisk(dd, p95, canSurvive) : 0;
    const evenSplit = p95 > 0 ? floorToWholeCents(dd / p95) : 0;

    return {
        evenSplit,
        isJustUnderSplit: safeRisk < evenSplit,
        lossToler,
        p95,
        rows,
        safeRisk,
    };
}

export function shownSafeRisk(
    { evenSplit, isJustUnderSplit, safeRisk }: ResilienceFigures,
    accountSize: number,
): ShownSafeRisk {
    const isBelow = isJustUnderSplit && Number.isSafeInteger(evenSplit);
    const amount = isBelow
        ? evenSplit
        : safeRisk >= 1
          ? Math.floor(safeRisk)
          : safeRisk;
    return {
        amount,
        isBelow,
        share: accountSize > 0 ? amount / accountSize : 0,
    };
}

function largestSurvivingRisk(
    drawdownAmount: number,
    losses: number,
    canSurvive: (loss: number) => boolean,
): number {
    const evenSplit = floorToWholeCents(drawdownAmount / losses);
    return canSurvive(losses * evenSplit)
        ? evenSplit
        : Math.max(0, floorToWholeCents(evenSplit - ONE_CENT));
}

function lossTolerance({
    plan,
    riskPerTrade,
}: Pick<SimInputs, 'plan' | 'riskPerTrade'>): number {
    return survivingLossCount(
        plan.drawdown.amount,
        riskPerTrade,
        survivalOf(plan),
    );
}

function streaksAround(lossToler: number): readonly number[] {
    const streaks: number[] = [...BASE_STREAKS];
    if (
        lossToler > 0 &&
        lossToler <= MAX_LISTED_TOLERANCE &&
        !streaks.includes(lossToler)
    ) {
        streaks.push(lossToler);
        streaks.sort((a, b) => a - b);
    }
    return streaks;
}

function survivalOf({
    accountSize,
    drawdown,
}: SimInputs['plan']): (loss: number) => boolean {
    return (loss) => drawdown.survivesLossFromStart(accountSize, loss);
}

function survivingLossCount(
    drawdownAmount: number,
    riskPerTrade: number,
    canSurvive: (loss: number) => boolean,
): number {
    if (riskPerTrade <= 0) return 0;
    const fits = Math.floor(drawdownAmount / riskPerTrade);
    return fits > 0 && !canSurvive(fits * riskPerTrade) ? fits - 1 : fits;
}
