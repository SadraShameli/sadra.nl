import {
    DpGateFailureCode,
    DpGateMetric,
    type DpGateResult,
    DpGateResultKind,
    DpNotValidatedCause,
} from '~/lib/prop-calculator/advisor';
import {
    type InstrumentSymbol,
    type PayoutRequestPolicy,
} from '~/lib/prop-calculator/core';
import { RateSearchStatus } from '~/lib/prop-calculator/core/AverageRewardSolver';

export const DP_GATE_MIN_ITERATIONS = 12;

export enum DpEvalObjective {
    CashAtPass = 'cash-at-pass',
    PassProbability = 'pass-probability',
}

export interface DpGateBasis {
    readonly instrument: InstrumentSymbol | null;
    readonly payoutRequestPolicy: PayoutRequestPolicy;
    readonly payoutRequestSize: null | number;
    readonly retainedCushion: number;
    readonly stopPoints: null | number;
}

export interface DpGateCitation {
    readonly date: string;
    readonly file: string;
    readonly row: string;
}

export interface DpGateMonthlyNet {
    readonly creditFree: number;
    readonly creditInclusive: number;
}

export interface DpGateRatios {
    readonly creditFree: null | number;
    readonly creditInclusive: null | number;
}

export interface DpGateRun {
    readonly citation: DpGateCitation;
    readonly dp: DpGateMonthlyNet;
    readonly dpBasis: DpGateBasis;
    readonly engineRef: string;
    readonly evalObjective: DpEvalObjective;
    readonly flat: DpGateMonthlyNet;
    readonly flatBasis: DpGateBasis;
    readonly planSerial: string;
    readonly ranOn: string;
    readonly solve: DpGateSolveRecord;
}

export interface DpGateSolveRecord {
    readonly exitCode: number;
    readonly iterations: number;
    readonly status: RateSearchStatus;
    readonly unconvergedLevels: number;
}

export interface DpNotValidatedVerdict {
    readonly citation: DpGateCitation | null;
    readonly failure: DpGateFailureCode;
    readonly result: DpGateResult | null;
    readonly validated: false;
}

export interface DpValidatedVerdict {
    readonly citation: DpGateCitation;
    readonly evalObjective: DpEvalObjective;
    readonly ratios: DpGateRatios;
    readonly validated: true;
}

export type DpValidationVerdict = DpNotValidatedVerdict | DpValidatedVerdict;

interface MetricComparison {
    readonly dp: number;
    readonly flat: number;
    readonly metric: DpGateMetric;
}

export function dpNotValidatedCauseOf(
    failure: DpGateFailureCode,
): DpNotValidatedCause | null {
    switch (failure) {
        case DpGateFailureCode.BelowBestFlat:
        case DpGateFailureCode.InstrumentMismatch:
        case DpGateFailureCode.PayoutPolicyMismatch:
        case DpGateFailureCode.StopMismatch: {
            return null;
        }
        case DpGateFailureCode.NoGateRun: {
            return DpNotValidatedCause.NoGateRun;
        }
        case DpGateFailureCode.RetainedCushionMismatch: {
            return DpNotValidatedCause.RetainedCushionMismatch;
        }
        case DpGateFailureCode.SolveNotConverged: {
            return DpNotValidatedCause.SolveCapReached;
        }
        case DpGateFailureCode.StaleTree: {
            return DpNotValidatedCause.StaleTree;
        }
    }
}

export function evaluateDpGateRun(
    run: DpGateRun,
    g2RecordedOn: null | string,
): DpValidationVerdict {
    const { citation, dpBasis, flatBasis } = run;
    const notValidated = (
        failure: DpGateFailureCode,
        result: DpGateResult | null = null,
    ): DpNotValidatedVerdict => ({
        citation,
        failure,
        result,
        validated: false,
    });
    if (
        g2RecordedOn === null ||
        run.ranOn <= g2RecordedOn ||
        run.engineRef.trim() === ''
    ) {
        return notValidated(DpGateFailureCode.StaleTree);
    }
    const unconverged = unconvergedResult(run.solve);
    if (unconverged !== null) {
        return notValidated(DpGateFailureCode.SolveNotConverged, unconverged);
    }
    if (dpBasis.retainedCushion !== flatBasis.retainedCushion) {
        return notValidated(DpGateFailureCode.RetainedCushionMismatch, {
            dp: dpBasis.retainedCushion,
            flat: flatBasis.retainedCushion,
            kind: DpGateResultKind.Cushion,
        });
    }
    if (
        dpBasis.payoutRequestPolicy !== flatBasis.payoutRequestPolicy ||
        dpBasis.payoutRequestSize !== flatBasis.payoutRequestSize
    ) {
        return notValidated(DpGateFailureCode.PayoutPolicyMismatch);
    }
    if (dpBasis.instrument !== flatBasis.instrument) {
        return notValidated(DpGateFailureCode.InstrumentMismatch);
    }
    if (dpBasis.stopPoints !== flatBasis.stopPoints) {
        return notValidated(DpGateFailureCode.StopMismatch);
    }
    const comparisons: readonly MetricComparison[] = [
        {
            dp: run.dp.creditInclusive,
            flat: run.flat.creditInclusive,
            metric: DpGateMetric.CreditInclusive,
        },
        {
            dp: run.dp.creditFree,
            flat: run.flat.creditFree,
            metric: DpGateMetric.CreditFree,
        },
    ];
    const below = comparisons.find(({ dp, flat }) => dp < flat);
    if (below !== undefined) {
        return notValidated(
            DpGateFailureCode.BelowBestFlat,
            belowBestFlatResult(below),
        );
    }
    return {
        citation,
        evalObjective: run.evalObjective,
        ratios: {
            creditFree: ratioOf(run.dp.creditFree, run.flat.creditFree),
            creditInclusive: ratioOf(
                run.dp.creditInclusive,
                run.flat.creditInclusive,
            ),
        },
        validated: true,
    };
}

function belowBestFlatResult({
    dp,
    flat,
    metric,
}: MetricComparison): DpGateResult {
    const ratio = ratioOf(dp, flat);
    return ratio === null
        ? { dp, flat, kind: DpGateResultKind.BelowFlatAmounts, metric }
        : { kind: DpGateResultKind.BelowFlat, metric, ratio };
}

function ratioOf(dp: number, flat: number): null | number {
    return flat > 0 ? dp / flat : null;
}

function unconvergedResult(solve: DpGateSolveRecord): DpGateResult | null {
    const { exitCode, iterations, status, unconvergedLevels } = solve;
    if (status !== RateSearchStatus.Converged) {
        return { kind: DpGateResultKind.SolveCapReached };
    }
    if (unconvergedLevels > 0) {
        return {
            count: unconvergedLevels,
            kind: DpGateResultKind.UnconvergedLevels,
        };
    }
    if (exitCode !== 0) {
        return { code: exitCode, kind: DpGateResultKind.ExitCode };
    }
    return iterations < DP_GATE_MIN_ITERATIONS
        ? {
              count: iterations,
              kind: DpGateResultKind.Iterations,
              minimum: DP_GATE_MIN_ITERATIONS,
          }
        : null;
}
