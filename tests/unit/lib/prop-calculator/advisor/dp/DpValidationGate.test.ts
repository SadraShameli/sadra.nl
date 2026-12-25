import { describe, expect, it } from 'vitest';

import {
    DpGateFailureCode,
    dpGateFailureText,
    DpNotValidatedCause,
} from '~/lib/prop-calculator/advisor';
import {
    DP_GATE_MIN_ITERATIONS,
    DpEvalObjective,
    type DpGateBasis,
    type DpGateRun,
    dpNotValidatedCauseOf,
    evaluateDpGateRun,
} from '~/lib/prop-calculator/advisor/dp';
import {
    InstrumentSymbol,
    PayoutRequestPolicy,
} from '~/lib/prop-calculator/core';
import { RateSearchStatus } from '~/lib/prop-calculator/core/AverageRewardSolver';

import { ENGINE_TEXT } from '../../../../../stubs/engineText';

function writtenVerdict(verdict: ReturnType<typeof evaluateDpGateRun>) {
    if (verdict.validated) return verdict;
    const failure = dpGateFailureText(ENGINE_TEXT, verdict.failure, null);
    const written = dpGateFailureText(
        ENGINE_TEXT,
        verdict.failure,
        verdict.result,
    );
    return { ...verdict, result: written.slice(`${failure}: `.length) };
}

const G2 = '2026-10-01';

const BASIS: DpGateBasis = {
    instrument: InstrumentSymbol.MNQ,
    payoutRequestPolicy: PayoutRequestPolicy.FullRequestOnly,
    payoutRequestSize: 500,
    retainedCushion: 2000,
    stopPoints: 10,
};

function run(overrides: Partial<DpGateRun> = {}): DpGateRun {
    return {
        citation: {
            date: '2026-10-05',
            file: 'engine-results/2026-10-05-dp-gate.md',
            row: 'topstep no-fee-standard',
        },
        dp: { creditFree: 3300, creditInclusive: 3400 },
        dpBasis: BASIS,
        engineRef: 'be4620b3',
        evalObjective: DpEvalObjective.CashAtPass,
        flat: { creditFree: 3200, creditInclusive: 3300 },
        flatBasis: BASIS,
        planSerial: 'topstep:50000:no-fee-standard',
        ranOn: '2026-10-05',
        solve: {
            exitCode: 0,
            iterations: 12,
            status: RateSearchStatus.Converged,
            unconvergedLevels: 0,
        },
        ...overrides,
    };
}

describe('evaluateDpGateRun', () => {
    it('validates a fresh, converged, matched run that beats the best flat on both monthly nets', () => {
        const verdict = evaluateDpGateRun(run(), G2);

        expect(verdict).toEqual({
            citation: run().citation,
            evalObjective: DpEvalObjective.CashAtPass,
            ratios: {
                creditFree: 3300 / 3200,
                creditInclusive: 3400 / 3300,
            },
            validated: true,
        });
    });

    it('validates a run that exactly equals the best flat (at least as good, Q38 default)', () => {
        const verdict = evaluateDpGateRun(
            run({
                dp: { creditFree: 3200, creditInclusive: 3300 },
            }),
            G2,
        );

        expect(verdict.validated).toBe(true);
    });

    it('names the 0.99x result when the credit-inclusive net is just below the best flat', () => {
        const verdict = evaluateDpGateRun(
            run({
                dp: { creditFree: 3300, creditInclusive: 3101 },
                flat: { creditFree: 3200, creditInclusive: 3142 },
            }),
            G2,
        );

        expect(writtenVerdict(verdict)).toEqual({
            citation: run().citation,
            failure: DpGateFailureCode.BelowBestFlat,
            result: '0.99× the best fixed risk (with the last open payout)',
            validated: false,
        });
    });

    it('fails on the credit-free net alone: both metrics must pass (Q1 default)', () => {
        const verdict = evaluateDpGateRun(
            run({
                dp: { creditFree: 3000, creditInclusive: 3400 },
                flat: { creditFree: 3200, creditInclusive: 3300 },
            }),
            G2,
        );

        expect(writtenVerdict(verdict)).toMatchObject({
            failure: DpGateFailureCode.BelowBestFlat,
            result: '0.94× the best fixed risk (paid out)',
            validated: false,
        });
    });

    it('names dollars instead of a ratio when the best flat is not positive', () => {
        const verdict = evaluateDpGateRun(
            run({
                dp: { creditFree: -120, creditInclusive: -100 },
                flat: { creditFree: -50, creditInclusive: -40 },
            }),
            G2,
        );

        expect(writtenVerdict(verdict)).toMatchObject({
            failure: DpGateFailureCode.BelowBestFlat,
            result: '-$100 instead of -$40 with the best fixed risk (with the last open payout)',
            validated: false,
        });
    });

    it.each([
        [
            'the status is solve-cap-reached',
            { status: RateSearchStatus.SolveCapReached },
            'stopped too early',
        ],
        [
            'a funded level did not converge',
            { unconvergedLevels: 3 },
            '3 levels not finished',
        ],
        ['the exit code is 1', { exitCode: 1 }, 'error 1'],
        [
            'it ran 8 iterations',
            { iterations: 8 },
            `8 of ${DP_GATE_MIN_ITERATIONS} rounds`,
        ],
    ] as const)(
        'is not validated when %s',
        (_label, solveOverride, expectedResult) => {
            const verdict = evaluateDpGateRun(
                run({ solve: { ...run().solve, ...solveOverride } }),
                G2,
            );

            expect(writtenVerdict(verdict)).toEqual({
                citation: run().citation,
                failure: DpGateFailureCode.SolveNotConverged,
                result: expectedResult,
                validated: false,
            });
        },
    );

    it('requires at least 12 iterations', () => {
        const atMinimum = run({ solve: { ...run().solve, iterations: 12 } });

        expect(DP_GATE_MIN_ITERATIONS).toBe(12);
        expect(evaluateDpGateRun(atMinimum, G2).validated).toBe(true);
    });

    it('is not validated when the DP and the flat baseline used different retained cushions (the 2026-09-23 TopStep case)', () => {
        const verdict = evaluateDpGateRun(
            run({ dpBasis: { ...BASIS, retainedCushion: 0 } }),
            G2,
        );

        expect(writtenVerdict(verdict)).toEqual({
            citation: run().citation,
            failure: DpGateFailureCode.RetainedCushionMismatch,
            result: 'cushion $0 instead of $2,000',
            validated: false,
        });
    });

    it.each([
        [
            'payout policy',
            { payoutRequestPolicy: PayoutRequestPolicy.UpToRequest },
            DpGateFailureCode.PayoutPolicyMismatch,
        ],
        [
            'payout request size',
            { payoutRequestSize: 300 },
            DpGateFailureCode.PayoutPolicyMismatch,
        ],
        [
            'instrument',
            { instrument: InstrumentSymbol.ES },
            DpGateFailureCode.InstrumentMismatch,
        ],
        ['stop', { stopPoints: 12 }, DpGateFailureCode.StopMismatch],
    ] as const)(
        'is not validated when the %s differs between the DP and the flat baseline',
        (_label, basisOverride, failure) => {
            const verdict = evaluateDpGateRun(
                run({ flatBasis: { ...BASIS, ...basisOverride } }),
                G2,
            );

            expect(verdict).toMatchObject({ failure, validated: false });
        },
    );

    it('is not validated for a run dated on or before G2, or while G2 is not recorded (stale tree)', () => {
        for (const ranOn of ['2026-09-30', G2]) {
            expect(evaluateDpGateRun(run({ ranOn }), G2)).toMatchObject({
                failure: DpGateFailureCode.StaleTree,
                validated: false,
            });
        }
        expect(evaluateDpGateRun(run(), null)).toMatchObject({
            failure: DpGateFailureCode.StaleTree,
            validated: false,
        });
    });

    it('is not validated without an engine commit or content hash', () => {
        for (const engineRef of ['', ' '.repeat(3)]) {
            expect(evaluateDpGateRun(run({ engineRef }), G2)).toMatchObject({
                failure: DpGateFailureCode.StaleTree,
                validated: false,
            });
        }
    });

    it('checks staleness before convergence, and convergence before the basis and the ratio', () => {
        const everythingWrong = run({
            dp: { creditFree: 1, creditInclusive: 1 },
            dpBasis: { ...BASIS, retainedCushion: 0 },
            ranOn: '2026-09-01',
            solve: { ...run().solve, exitCode: 1 },
        });

        expect(evaluateDpGateRun(everythingWrong, G2)).toMatchObject({
            failure: DpGateFailureCode.StaleTree,
        });
        expect(
            evaluateDpGateRun({ ...everythingWrong, ranOn: '2026-10-05' }, G2),
        ).toMatchObject({ failure: DpGateFailureCode.SolveNotConverged });
        expect(
            evaluateDpGateRun(
                {
                    ...everythingWrong,
                    ranOn: '2026-10-05',
                    solve: run().solve,
                },
                G2,
            ),
        ).toMatchObject({ failure: DpGateFailureCode.RetainedCushionMismatch });
    });

    it('carries the eval objective of a validated run so a pass-probability verdict can be told apart', () => {
        const verdict = evaluateDpGateRun(
            run({ evalObjective: DpEvalObjective.PassProbability }),
            G2,
        );

        expect(verdict).toMatchObject({
            evalObjective: DpEvalObjective.PassProbability,
            validated: true,
        });
    });
});

describe('dpNotValidatedCauseOf', () => {
    it('maps the failures PT-19 already has a cause for and leaves the rest null', () => {
        expect(
            Object.values(DpGateFailureCode).map((failure) => [
                failure,
                dpNotValidatedCauseOf(failure),
            ]),
        ).toEqual([
            [DpGateFailureCode.BelowBestFlat, null],
            [DpGateFailureCode.InstrumentMismatch, null],
            [DpGateFailureCode.NoGateRun, DpNotValidatedCause.NoGateRun],
            [DpGateFailureCode.PayoutPolicyMismatch, null],
            [
                DpGateFailureCode.RetainedCushionMismatch,
                DpNotValidatedCause.RetainedCushionMismatch,
            ],
            [
                DpGateFailureCode.SolveNotConverged,
                DpNotValidatedCause.SolveCapReached,
            ],
            [DpGateFailureCode.StaleTree, DpNotValidatedCause.StaleTree],
            [DpGateFailureCode.StopMismatch, null],
        ]);
    });
});
