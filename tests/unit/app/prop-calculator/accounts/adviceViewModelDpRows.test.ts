import { afterEach, describe, expect, it, vi } from 'vitest';

import {
    DP_ADVICE_ROWS_SHOWN,
    type DpAdviceRecordInput,
    dpAdviceRowViewsOf,
    DpSamplesViewKind,
} from '~/app/[locale]/(dashboard)/profile/prop-calculator/accounts/_components/advice/adviceViewModel';
import {
    dollars,
    FundedDpModelGapKind,
    InstrumentSymbol,
} from '~/lib/prop-calculator';
import {
    DpAdviceGap,
    DpAdviceStalenessReason,
    DpGateFailureCode,
    DpSamplesKind,
    DpSampleStage,
    DpSamplesUnavailableReason,
    fundedDpModelGapClause,
    SizingObjective,
} from '~/lib/prop-calculator/advisor';
import { DpValueStateKind } from '~/lib/schemas/propAccountOutputs';

import { ACCOUNT_DETAIL_TEXT } from '../../../../stubs/accountDetailText';
import { ENGINE_TEXT } from '../../../../stubs/engineText';

const CONFIG_KEY = 'a1b2c3d4e5f60718293a4b5c6d7e8f90';

function onlyRow(input: DpAdviceRecordInput) {
    const { rows } = dpAdviceRowViewsOf(ACCOUNT_DETAIL_TEXT, ENGINE_TEXT, [
        input,
    ]);
    const [row] = rows;
    if (row === undefined || rows.length !== 1) {
        throw new Error('expected exactly one DP row view');
    }
    return row;
}

function record(
    overrides: Partial<DpAdviceRecordInput> = {},
): DpAdviceRecordInput {
    return {
        assumedInstrument: null,
        assumedStopPoints: null,
        configKey: CONFIG_KEY,
        eligible: true,
        gaps: [],
        gateFailure: DpGateFailureCode.NoGateRun,
        gateResult: null,
        id: 'advice-1',
        ineligibleReason: null,
        objective: SizingObjective.MonthlyNet,
        runtimeMs: 12_300,
        samples: {
            kind: DpSamplesKind.Sampled,
            samples: [
                {
                    cushionCents: 200_000,
                    placedRiskCents: 40_000,
                    riskCents: 45_000,
                    rungOffset: 0,
                    tradeIndex: 0,
                },
                {
                    cushionCents: 200_000,
                    placedRiskCents: 20_000,
                    riskCents: 25_000,
                    rungOffset: 0,
                    tradeIndex: 1,
                },
                {
                    cushionCents: 300_000,
                    placedRiskCents: 60_000,
                    riskCents: 62_500,
                    rungOffset: 1,
                    tradeIndex: 0,
                },
            ],
            stage: DpSampleStage.Funded,
        },
        solvedAt: new Date('2026-10-02T09:30:00Z'),
        solverVersion: 1,
        staleness: [],
        validated: false,
        validationRef: null,
        valueSamples: [],
        ...overrides,
    };
}

describe('dpAdviceRowViewsOf', () => {
    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it('dates a solve on the day it was for the trader, also after midnight', () => {
        vi.stubEnv('TZ', 'Europe/Amsterdam');
        const solvedAt = new Date('2026-10-02T22:30:00Z');
        expect(onlyRow(record({ solvedAt })).provenanceText).toContain(
            '3 Oct 2026',
        );
    });

    it('states that an unvalidated row is not validated and must not size an account, with the stored gate failure', () => {
        const row = onlyRow(record());
        expect(row.isValidated).toBe(false);
        expect(row.validationText).toBe(
            'Not checked: this plan has not been checked. Follow your own rules, not these figures.',
        );
    });

    it('prints the stored gate result text after the failure instead of a generic line', () => {
        const row = onlyRow(
            record({
                gateFailure: DpGateFailureCode.BelowBestFlat,
                gateResult: '0.99× the best fixed risk (credit-free)',
            }),
        );
        expect(row.validationText).toBe(
            'Not checked: a fixed risk does better: 0.99× the best fixed risk (credit-free). Follow your own rules, not these figures.',
        );
        expect(row.validationText).not.toContain(
            'no recorded gate run had passed',
        );
    });

    it('prints the solve cap result for a gate run that did not converge', () => {
        const row = onlyRow(
            record({
                gateFailure: DpGateFailureCode.SolveNotConverged,
                gateResult: 'solve-cap-reached',
            }),
        );
        expect(row.validationText).toBe(
            'Not checked: the check was not finished: stopped too early. Follow your own rules, not these figures.',
        );
    });

    it('says a row stored before the gate result was kept has no stored gate result, instead of guessing one', () => {
        const row = onlyRow(record({ gateFailure: null, gateResult: null }));
        expect(row.validationText).toBe(
            'Not checked: the check was not saved. Follow your own rules, not these figures.',
        );
    });

    it('says an ineligible row has no gate run to report', () => {
        const row = onlyRow(
            record({
                eligible: false,
                gateFailure: null,
                gateResult: null,
                ineligibleReason: 'Plan is instant-funded.',
            }),
        );
        expect(row.validationText).toBe(
            'Not checked: the rules of this plan are too complex, so there is nothing to check. Follow your own rules, not these figures.',
        );
    });

    it('cites the gate row for a validated row', () => {
        const row = onlyRow(
            record({
                validated: true,
                validationRef: 'engine-results/2026-10-05-dp-gate.md#row-3',
            }),
        );
        expect(row.isValidated).toBe(true);
        expect(row.validationText).toBe(
            'Checked (engine-results/2026-10-05-dp-gate.md#row-3).',
        );
    });

    it('says a validated row has no citation instead of inventing one', () => {
        const row = onlyRow(record({ validated: true, validationRef: null }));
        expect(row.validationText).toBe('Checked.');
    });

    it('shows eligibility from the typed fields and the stored reason for an ineligible row', () => {
        expect(onlyRow(record()).eligibilityText).toBe(
            'This can be calculated for the plan.',
        );
        const ineligible = onlyRow(
            record({
                eligible: false,
                ineligibleReason:
                    'Plan is instant-funded, so there is no eval phase.',
                samples: {
                    kind: DpSamplesKind.Unavailable,
                    reason: DpSamplesUnavailableReason.NotEligible,
                    stage: DpSampleStage.Funded,
                },
            }),
        );
        expect(ineligible.eligibilityText).toBe(
            'This cannot be calculated for the plan: Plan has no eval',
        );
        expect(ineligible.samples).toEqual({
            kind: DpSamplesViewKind.Unavailable,
            text: 'Not shown: the rules of this plan are too complex.',
        });
    });

    it('prints intended and placed risk per rung offset in dollars, with the placement assumption', () => {
        const row = onlyRow(record());
        expect(row.samples).toEqual({
            kind: DpSamplesViewKind.Sampled,
            lines: [
                {
                    cushionText: '$2,000',
                    label: 'Now',
                    riskTexts: [
                        'Trade 1: $450, in whole contracts $400',
                        'Trade 2: $250, in whole contracts $200',
                    ],
                },
                {
                    cushionText: '$3,000',
                    label: 'After 1 win',
                    riskTexts: ['Trade 1: $625, in whole contracts $600'],
                },
            ],
            stageText: 'Risk per funded trade, after each loss',
        });
        expect(row.assumptionTexts).toEqual([
            'Calculated with another instrument and stop than you entered above.',
        ]);
    });

    it('names the stored instrument and stop as the solve assumptions, not the ones entered above', () => {
        const row = onlyRow(
            record({
                assumedInstrument: InstrumentSymbol.MNQ,
                assumedStopPoints: 12.5,
            }),
        );
        expect(row.assumptionTexts).toEqual([
            'Calculated with MNQ and a stop of 12.5 points, not with what you entered above.',
        ]);
    });

    it('names the stored instrument and stop even when no risk samples are shown', () => {
        const row = onlyRow(
            record({
                assumedInstrument: InstrumentSymbol.ES,
                assumedStopPoints: 4,
                samples: {
                    kind: DpSamplesKind.Unavailable,
                    reason: DpSamplesUnavailableReason.EvalRowsSuppressed,
                    stage: DpSampleStage.Eval,
                },
            }),
        );
        expect(row.assumptionTexts).toEqual([
            'Calculated with ES and a stop of 4 points, not with what you entered above.',
        ]);
    });

    it('prints intended risk only when no placement was solved, and adds no placement assumption', () => {
        const row = onlyRow(
            record({
                gaps: [{ kind: DpAdviceGap.ContinuousRiskAssumed }],
                samples: {
                    kind: DpSamplesKind.Sampled,
                    samples: [
                        {
                            cushionCents: 150_000,
                            placedRiskCents: null,
                            riskCents: 33_300,
                            rungOffset: -2,
                            tradeIndex: 0,
                        },
                    ],
                    stage: DpSampleStage.Eval,
                },
            }),
        );
        expect(row.samples).toEqual({
            kind: DpSamplesViewKind.Sampled,
            lines: [
                {
                    cushionText: '$1,500',
                    label: 'After 2 losses',
                    riskTexts: ['Trade 1: $333'],
                },
            ],
            stageText: 'Risk per eval trade, after each loss',
        });
        expect(row.assumptionTexts).toEqual([]);
    });

    it.each([
        [
            DpSamplesUnavailableReason.EvalDayPastHorizon,
            'the eval is longer than was calculated',
        ],
        [
            DpSamplesUnavailableReason.EvalElapsedDaysMissing,
            'fill in how many days the eval has taken',
        ],
        [
            DpSamplesUnavailableReason.EvalRowsSuppressed,
            'this plan has not been checked',
        ],
        [
            DpSamplesUnavailableReason.EvalStateUnreached,
            'your balance is not in the calculation',
        ],
        [
            DpSamplesUnavailableReason.FundedCycleCountsInvalid,
            'the days since your last payout cannot be right',
        ],
        [
            DpSamplesUnavailableReason.FundedLevelUnreachable,
            'your number of payouts is not possible with this plan',
        ],
        [
            DpSamplesUnavailableReason.NotEligible,
            'the rules of this plan are too complex',
        ],
    ])('explains unavailable samples (%s)', (reason, text) => {
        const row = onlyRow(
            record({
                samples: {
                    kind: DpSamplesKind.Unavailable,
                    reason,
                    stage: DpSampleStage.Eval,
                },
            }),
        );
        expect(row.samples).toEqual({
            kind: DpSamplesViewKind.Unavailable,
            text: `Not shown: ${text}.`,
        });
    });

    it.each([
        [
            { kind: DpAdviceGap.StateAtGridTop },
            'your balance is higher than was calculated',
        ],
        [
            { kind: DpAdviceGap.DayStopRuleNotModeled },
            'your rule to stop for the day does not count',
        ],
        [
            { kind: DpAdviceGap.ContinuousRiskAssumed },
            'risks are not rounded to whole contracts',
        ],
        [
            {
                kind: DpAdviceGap.ConsistencyGridTruncates,
                lockedTopCents: 450_000,
            },
            'balances with more than $4,500 above the drawdown limit count as $4,500',
        ],
        [
            {
                drawdownCents: 250_050,
                kind: DpAdviceGap.EvalGridMisaligned,
                stepCents: 10_000,
            },
            'the eval drawdown of $2,500.50 does not divide evenly by $100',
        ],
    ] as const)('words gap %j from its typed fields', (gap, text) => {
        expect(onlyRow(record({ gaps: [gap] })).gapTexts).toEqual([text]);
    });

    it.each([
        {
            kind: FundedDpModelGapKind.CalendarWeekInactivityIgnored,
            message: 'closes its funded phase for an empty calendar week',
        },
        {
            kind: FundedDpModelGapKind.FundedGridSaturationHigh,
            shareAtOrAboveTop: 0.025,
        },
        {
            kind: FundedDpModelGapKind.LifetimeDollarCapIgnored,
            maxLifetimePayoutDollars: dollars(100_000),
        },
        {
            fromPayoutIndex: 4,
            kind: FundedDpModelGapKind.PayoutCountTierBeyondRegimeCap,
            payoutRegimeCap: 3,
        },
        { kind: FundedDpModelGapKind.PayoutFloorReleaseUnvalidated },
        {
            kind: FundedDpModelGapKind.PayoutTriggeredLockPreLockOffsetSaturates,
        },
    ] as const)(
        'words funded model gap %j with the same clause the CLI prints',
        (gap) => {
            expect(onlyRow(record({ gaps: [gap] })).gapTexts).toEqual([
                `This plan: ${fundedDpModelGapClause(ENGINE_TEXT, gap)}.`,
            ]);
        },
    );

    it('flags a stale row with one text per reason', () => {
        const fresh = onlyRow(record());
        expect(fresh.isStale).toBe(false);
        expect(fresh.staleTexts).toEqual([]);
        const stale = onlyRow(
            record({
                staleness: [
                    DpAdviceStalenessReason.NewerSnapshot,
                    DpAdviceStalenessReason.PlanRulesChanged,
                    DpAdviceStalenessReason.SolverVersionChanged,
                ],
            }),
        );
        expect(stale.isStale).toBe(true);
        expect(stale.staleTexts).toEqual([
            'You entered a newer balance after this.',
            'The rules of the plan changed after this.',
            'The way it is calculated changed after this.',
        ]);
    });

    it('shows value figures only for a validated row and says they are hidden otherwise', () => {
        const valueSamples = [
            {
                kind: DpValueStateKind.Current,
                rateAdjustedValueCents: 123_400,
                riskCents: null,
                valueCents: 250_000,
            },
            {
                kind: DpValueStateKind.AfterWin,
                rateAdjustedValueCents: null,
                riskCents: 40_000,
                valueCents: 270_000,
            },
            {
                kind: DpValueStateKind.AfterLoss,
                rateAdjustedValueCents: null,
                riskCents: 40_000,
                valueCents: 215_000,
            },
            {
                kind: DpValueStateKind.Candidate,
                rateAdjustedValueCents: null,
                riskCents: 55_000,
                valueCents: 260_000,
            },
        ];
        const validated = onlyRow(
            record({
                validated: true,
                validationRef: 'file#row',
                valueSamples,
            }),
        );
        expect(validated.valueTexts).toEqual([
            'Your state: value $2,500 (rate-adjusted $1,234)',
            'After a win at $400: value $2,700',
            'After a loss at $400: value $2,150',
            'Candidate risk $550: value $2,600',
        ]);
        expect(validated.valueNote).toBeNull();
        const unvalidated = onlyRow(record({ valueSamples }));
        expect(unvalidated.valueTexts).toEqual([]);
        expect(unvalidated.valueNote).toBe(
            'Values are shown once this is checked.',
        );
        expect(onlyRow(record()).valueNote).toBeNull();
    });

    it('says a row stored without a solve was not solved', () => {
        expect(onlyRow(record({ runtimeMs: 0 })).provenanceText).toBe(
            'Saved on 2 Oct 2026 without a result (Net per month; 1, a1b2c3d4e5f6)',
        );
    });

    it('describes the solve from stored fields only', () => {
        expect(onlyRow(record()).provenanceText).toBe(
            'Calculated on 2 Oct 2026 in 12.3 s (Net per month; 1, a1b2c3d4e5f6)',
        );
    });

    it('keeps only the newest row per config key, newest first', () => {
        const older = record({
            id: 'older',
            solvedAt: new Date('2026-09-01T00:00:00Z'),
        });
        const newer = record({
            id: 'newer',
            solvedAt: new Date('2026-10-01T00:00:00Z'),
        });
        const other = record({
            configKey: 'ffffffffffffffffffffffffffffffff',
            id: 'other',
            solvedAt: new Date('2026-09-15T00:00:00Z'),
        });
        const { hiddenCount, rows } = dpAdviceRowViewsOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            [older, other, newer],
        );
        expect(rows.map((row) => row.id)).toEqual(['newer', 'other']);
        expect(hiddenCount).toBe(0);
    });

    it('counts the rows beyond the display cap instead of dropping them silently', () => {
        const many = Array.from({ length: DP_ADVICE_ROWS_SHOWN + 2 }, (_, i) =>
            record({
                configKey: `key-${String(i).padStart(2, '0')}`,
                id: `row-${String(i)}`,
                solvedAt: new Date(Date.UTC(2026, 9, 1 + i)),
            }),
        );
        const { hiddenCount, hiddenText, rows } = dpAdviceRowViewsOf(
            ACCOUNT_DETAIL_TEXT,
            ENGINE_TEXT,
            many,
        );
        expect(rows).toHaveLength(DP_ADVICE_ROWS_SHOWN);
        expect(hiddenCount).toBe(2);
        expect(hiddenText).toBe(
            '2 calculations with other settings not shown.',
        );
        expect(
            dpAdviceRowViewsOf(
                ACCOUNT_DETAIL_TEXT,
                ENGINE_TEXT,
                many.slice(0, DP_ADVICE_ROWS_SHOWN + 1),
            ).hiddenText,
        ).toBe('1 calculation with other settings not shown.');
        expect(rows[0]?.id).toBe(`row-${String(DP_ADVICE_ROWS_SHOWN + 1)}`);
    });

    it('is empty for no records', () => {
        expect(
            dpAdviceRowViewsOf(ACCOUNT_DETAIL_TEXT, ENGINE_TEXT, []),
        ).toEqual({
            hiddenCount: 0,
            hiddenText: null,
            rows: [],
        });
    });
});
